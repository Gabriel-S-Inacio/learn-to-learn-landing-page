import { lazy, Suspense } from 'react'
import useReducedMotion from '../hooks/useReducedMotion'
import animationData from '../assets/learning-book.json'

const Lottie = lazy(() => import('./LearningPlayer'))

export default function EducationalAnimation() {
  const reducedMotion = useReducedMotion()
  if (reducedMotion) return null
  return (
    <div className="learning-animation" aria-hidden="true">
      <Suspense fallback={null}>
        <Lottie src={animationData} loop autoplay style={{ width: '100%', height: '100%' }} rendererSettings={{ progressiveLoad: true }} />
      </Suspense>
    </div>
  )
}
