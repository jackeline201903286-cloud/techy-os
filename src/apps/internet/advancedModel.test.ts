import { describe,expect,it } from 'vitest';
import { ADVANCED_TASKS,advancedTasks,checkOrderPart,choiceOptions } from './advancedModel';
import type { AdvancedTier } from './advancedModel';
import type { InternetChapterId } from './chapters';
describe('advanced Internet chapters',()=>{
  it('supplies fifteen distinct four-task levels with answerable options',()=>{
    const ids:string[]=[];
    for(const chapter of Object.keys(ADVANCED_TASKS) as InternetChapterId[]){
      const sets=([4,5,6] as AdvancedTier[]).map(t=>advancedTasks(chapter,t));expect(new Set(sets.map(set=>JSON.stringify(set))).size).toBe(3);
      for(const tasks of sets){expect(tasks).toHaveLength(4);for(const task of tasks){ids.push(task.id);expect(new Set(task.options.map(o=>o.id)).size).toBe(task.options.length);expect(new Set(task.answer).size).toBe(task.answer.length);for(const answer of task.answer)expect(task.options.filter(o=>o.id===answer)).toHaveLength(1);if(task.kind==='choice')expect(task.answer).toHaveLength(1);else expect(task.answer).toHaveLength(task.options.length);}}
    }
    expect(ids).toHaveLength(60);expect(new Set(ids).size).toBe(60);
  });
  it('accepts ordered cards exactly once and rejects the wrong card or slot',()=>{
    const task=advancedTasks('post',6).find(t=>t.kind==='order')!;
    expect(checkOrderPart(task,[],task.answer[0],0)).toBe('correct');
    expect(checkOrderPart(task,[],task.answer[1],0)).toBe('wrong');
    expect(checkOrderPart(task,[],task.answer[0],1)).toBe('wrong');
    expect(checkOrderPart(task,[task.answer[0]],task.answer[0],1)).toBe('ignore');
    expect(checkOrderPart(task,[],'external-payload',0)).toBe('ignore');
    const placed:string[]=[];for(const id of task.answer){expect(checkOrderPart(task,placed,id,placed.length)).toBe('correct');placed.push(id);}
  });
  it('choice rotation preserves all options without mutating source data',()=>{
    const task=advancedTasks('schloss',6)[0],before=JSON.stringify(task);
    for(let i=0;i<6;i++)expect(choiceOptions(task,i).map(o=>o.id).sort()).toEqual(task.options.map(o=>o.id).sort());
    expect(JSON.stringify(task)).toBe(before);
  });
  it('uses demonstration hostnames only in its simulated address bars',()=>{
    for(const task of Object.values(ADVANCED_TASKS).flatMap(tiers=>Object.values(tiers).flat()))if(task.address){const url=new URL(task.address);expect(url.hostname.endsWith('.example')).toBe(true);expect(['http:','https:']).toContain(url.protocol);}
  });
});
