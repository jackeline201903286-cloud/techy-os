import {describe,expect,it} from 'vitest';
import {RUNNER_SKINS,DEFAULT_RUNNER_SKIN,canUseRunnerSkin,sanitizeRunnerSkin} from './runner';
import {createProfile} from './profile';
import {sanitizeProfile} from './storage';
import {buy,shopItem,SHOP_CATEGORIES} from './shop';
const now='2026-12-02T00:00:00Z';
const profile={...createProfile({name:'Dino',avatar:'techy',age:6},'p',now),bytes:200};
describe('Dibujitos comprables del corredor',()=>{
 it('includes a free default and four different paid styles',()=>{
  expect(RUNNER_SKINS).toHaveLength(5);expect(RUNNER_SKINS.filter(s=>s.price>0)).toHaveLength(4);
  expect(canUseRunnerSkin(DEFAULT_RUNNER_SKIN,[])).toBe(true);
  expect(SHOP_CATEGORIES.some(c=>c.id==='jugable')).toBe(true);
  expect(sanitizeRunnerSkin('runner-cosmos',[])).toBe(DEFAULT_RUNNER_SKIN);
  expect(sanitizeRunnerSkin('not-a-skin',['not-a-skin'])).toBe(DEFAULT_RUNNER_SKIN);
 });
 it.each(RUNNER_SKINS.filter(s=>s.price>0))('buys $id exactly once and preserves ownership and equipped style after loading',skin=>{
  const item=shopItem(skin.id)!;
  const poor=buy({...profile,bytes:skin.price-1},item,'x',now);expect(poor.ok).toBe(false);
  const purchased=buy(profile,item,'x',now);if(!purchased.ok)throw Error('Purchase failed');
  expect(purchased.profile.bytes).toBe(200-skin.price);expect(purchased.profile.files).toEqual(profile.files);
  expect(canUseRunnerSkin(skin.id,purchased.profile.owned)).toBe(true);
  const again=buy(purchased.profile,item,'y',now);if(!again.ok)throw Error('Owned style lost');
  expect(again.profile.bytes).toBe(purchased.profile.bytes);expect(again.profile.owned.filter(id=>id===skin.id)).toHaveLength(1);
  const loaded=sanitizeProfile({...again.profile,runnerSkin:skin.id});
  expect(loaded?.runnerSkin).toBe(skin.id);expect(loaded?.owned).toContain(skin.id);
 });
 it('uses the catalog price and keeps consecutive purchases above zero',()=>{
  const item=shopItem('runner-cosmos')!;
  const purchase=buy({...profile,bytes:75},{...item,price:-100},'x',now);
  if(!purchase.ok)throw Error('Purchase failed');expect(purchase.profile.bytes).toBe(0);
  expect(buy(purchase.profile,shopItem('runner-sol')!,'y',now).ok).toBe(false);
  expect(buy(profile,{...item,id:'unknown'},'z',now).ok).toBe(false);
 });
});
