'use client'
import dynamic from 'next/dynamic'

const CalculadoraComponent = dynamic(() => import('./CalculadoraComponent'), { ssr: false })
import HeroCalc from './components/HeroCalc';

export default function CalculadoraViabilidadePage() {
  return (
    <>
      <HeroCalc ptax="R$ 5,43" />
      <div id="form-viabilidade" className="max-w-7xl mx-auto px-4 py-8">
        <CalculadoraComponent />
      </div>
    </>
  );
}