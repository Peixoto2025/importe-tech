'use client'
import {useEffect,useRef,useState} from'react'

export function useMountedRef(){
  const r=useRef(true)
  useEffect(()=>()=>{r.current=false},[])
  return r
}

export function useSafeState<S>(init:S){
  const m=useMountedRef()
  const[s,_set]=useState(init)
  const set=(v:any)=>{ if(m.current) _set(v) }
  return [s,set] as const
}

/** Executa async e cancela no unmount */
export function useAsyncEffect(
  fn:(alive:()=>boolean)=>Promise<void>|void, deps:any[]
){
  useEffect(()=>{
    let alive=true; const isAlive=()=>alive
    ;(async()=>{ try{ await fn(isAlive) }catch(e){console.error(e)} })()
    return()=>{ alive=false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },deps)
}