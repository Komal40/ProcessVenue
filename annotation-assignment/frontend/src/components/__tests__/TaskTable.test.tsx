// 1. BUILT-IN IMPORTS 
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

// 2. USER-DEFINED IMPORTS 
import tasksReducer from '../../store/tasksSlice';
import { TaskTable } from '../TaskTable';

// 3. TEST SUITE (Jest Built-in)
describe('TaskTable Component', () => {

  test('renders task title on screen', () => {
    // A. (Built-in Redux Toolkit Function)
    const mockStore = configureStore({
      reducer: { tasks: tasksReducer }
    });

    // B. Virtual Screen par Draw/Render Kiya (@testing-library/react Built-in)
    render(
      <Provider store={mockStore}>
            <TaskTable data={[{ id: '1', title: 'Car Detection', type: 'image', status: 'todo', assignee: null, annotationCount: 0, updatedAt: 123456,meta: {} }]} />
      </Provider>
    );

    // C. Dom me Text Dhoondha (Built-in Query)
    const titleText = screen.getByText('Car Detection');

    // D. Assertion Check Kiya (Built-in Jest Matcher)
    expect(titleText).toBeInTheDocument();
  });

});