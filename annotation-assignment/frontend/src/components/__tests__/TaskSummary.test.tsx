import React from 'react';
import { render, screen } from '@testing-library/react';
import DOMPurify from 'dompurify';

describe('Task Summary XSS Security Sanitization', () => {
  test('strips dangerous <script> and onerror handlers from stream payload', () => {
    const dirtyPayload = `
      # Normal Summary Header
      <script>alert('xss-script')</script>
      <img src="x" onerror="alert('xss-img')" />
      Safe Text Content
    `;

    const cleanPayload = DOMPurify.sanitize(dirtyPayload, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'h1', 'h2', 'h3', 'ul', 'ol', 'li'],
    });

    expect(cleanPayload).not.toContain('<script>');
    expect(cleanPayload).not.toContain('onerror=');
    expect(cleanPayload).toContain('Safe Text Content');
  });
});