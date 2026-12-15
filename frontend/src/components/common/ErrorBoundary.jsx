import { Component } from 'react';
import ErrorPage from '../../pages/ErrorPage.jsx';

/**
 * Top-level React ErrorBoundary catching unexpected render errors
 * and rendering the Modern Indian Heritage ErrorPage fallback.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application render error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorPage error={this.state.error} resetError={this.handleReset} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
