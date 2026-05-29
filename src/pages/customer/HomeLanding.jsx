import React from 'react';
import Home from './Home';

// Temporary wrapper requested by task: create a customer home page.
// This keeps existing Home implementation intact and gives us a dedicated
// page component to route to without breaking current layouts.
export default function HomeLanding() {
  return <Home />;
}

