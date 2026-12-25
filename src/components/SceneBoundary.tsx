import { Component, type ErrorInfo, type ReactNode } from 'react'

interface SceneBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

interface SceneBoundaryState {
  hasError: boolean
}

export class SceneBoundary extends Component<SceneBoundaryProps, SceneBoundaryState> {
  state: SceneBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unable to render a 3D scene.', error, errorInfo.componentStack)
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}
