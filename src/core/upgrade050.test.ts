import { describe, expect, it } from 'vitest';
import { createAccount, checkAccount, sanitizeAccount, validUsername, validPracticePassword } from './credentials';
import { createProfile, applyLevelResult } from './profile';
import { sanitizeProfile, emptySave, exportSave, parseSaveFile } from './storage';
import { starsForMistakes } from '../apps/shared/levelTypes';
import { practiceLevelId, practiceTierOpen } from '../apps/techy/practiceProgress';
const base=()=>createProfile({name:'Luna7',avatar:'techy',age:5},'upgrade','2026-12-02');
describe('Actualización0.5: cuentas y progreso',()=>{
 it('comprueba usuario y contraseña sin guardar la contraseña en exportaciones',async()=>{
  const account=await createAccount('Niña7','Luna4');
  expect(await checkAccount(account,'NIÑA7','Luna4')).toBe(true);
  expect(await checkAccount(account,'niña8','Luna4')).toBe(false);
  expect(await checkAccount(account,'niña7','luna4')).toBe(false);
  expect(account.hash).toHaveLength(64);expect(account.salt).toHaveLength(32);
  expect((await createAccount('Niña7','Luna4')).hash).not.toBe(account.hash);
  const profile={...base(),account},file=exportSave({...emptySave(),profiles:[profile]},new Date('2026-12-02'));
  expect(file.text).not.toContain('Luna4');const loaded=parseSaveFile(file.text);expect(loaded.ok).toBe(true);
  if(loaded.ok)expect(await checkAccount(loaded.data.profiles[0].account!,'niña7','Luna4')).toBe(true);
 });
 it('valida entradas y sanea únicamente campos permitidos',async()=>{
  expect(validUsername('niño_7')).toBe(true);expect(validUsername('nin\u0303o_7')).toBe(true);expect(validUsername('un nombre')).toBe(false);
  expect(validPracticePassword('abc')).toBe(false);expect(validPracticePassword('Ñube1')).toBe(true);
  expect(sanitizeAccount({version:1,username:'a',salt:'x',hash:'x'})).toBeUndefined();
  const account=await createAccount('alba','Sol5');expect(sanitizeAccount({...account,password:'secreto'})).toEqual(account);
 });
 it('resta exactamente una estrella por error y conserva mejores resultados',()=>{
  expect([0,1,2,3,4].map(starsForMistakes)).toEqual([3,2,1,0,0]);
  const p=applyLevelResult(base(),'maus','taschenlampe',3,'now',undefined,6).profile;
  const failed=applyLevelResult(p,'maus','taschenlampe',0,'later',undefined,6);
  expect(failed.outcome.bytes).toBe(0);expect(failed.profile.progress.maus.taschenlampe.stars).toBe(3);
  expect(sanitizeProfile(p)?.progress.maus.taschenlampe.completedTier).toBe(6);
  const zero=applyLevelResult(base(),'maus','ballons',0,'now',undefined,6).profile;
  expect(zero.progress.maus.ballons.completedTier).toBeUndefined();
 });
 it('seis niveles individuales conservan el ID previo y exigen al menos una estrella',()=>{
  expect(practiceLevelId('contar',1)).toBe('contar');expect(practiceLevelId('contar',6)).toBe('contar-nivel-6');
  let p=base();expect(practiceTierOpen(p,'matematica','contar',1)).toBe(true);
  expect(practiceTierOpen(p,'matematica','contar',2)).toBe(false);
  p=applyLevelResult(p,'matematica','contar',0,'now').profile;expect(practiceTierOpen(p,'matematica','contar',2)).toBe(false);
  p=applyLevelResult(p,'matematica','contar',1,'now').profile;expect(practiceTierOpen(p,'matematica','contar',2)).toBe(true);
  expect(practiceTierOpen(p,'matematica','contar',3)).toBe(false);
 });
});
