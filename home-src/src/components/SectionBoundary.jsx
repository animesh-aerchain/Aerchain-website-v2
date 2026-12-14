import React from "react"

// One failing section must not blank the whole page: render nothing for it and log the error.
export default class SectionBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error(`[section ${this.props.name}]`, error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
