"use client";

import { Component, type ReactNode } from "react";

/** Keeps a rendering bug in one section from blanking the whole page. */
export default class ErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode; resetKey?: string }, { failed: boolean; key?: string }> {
  state = { failed: false, key: this.props.resetKey };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  static getDerivedStateFromProps(props: { resetKey?: string }, state: { failed: boolean; key?: string }) {
    return props.resetKey !== state.key ? { failed: false, key: props.resetKey } : null;
  }
  componentDidCatch(error: unknown) {
    console.error("[menu] render error", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
