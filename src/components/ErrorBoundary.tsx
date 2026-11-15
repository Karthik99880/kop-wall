import { Component, type ReactNode } from 'react';

interface State { error: Error | null }

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  private reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', background: 'var(--carbon)', color: 'var(--on-carbon)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 40, textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 30, fontWeight: 800 }}>Something broke</div>
        <div className="lab" style={{ maxWidth: 520 }}>{this.state.error.message}</div>
        <button
          onClick={this.reset}
          style={{ padding: '10px 22px', cursor: 'pointer', background: 'var(--accent)', color: 'var(--on-accent)', border: 0, borderRadius: 2, fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}
        >
          Try again
        </button>
      </div>
    );
  }
}
