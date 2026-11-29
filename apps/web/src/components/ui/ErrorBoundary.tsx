import { Component, type ReactNode } from "react";
import { Page } from "./Shell";
import { TroubleCard } from "./Absence";

/** Catches a page that throws while rendering and shows the calm "Something went wrong" page with a retry. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Page>
        <TroubleCard onRetry={() => this.setState({ failed: false })} />
      </Page>
    );
  }
}
