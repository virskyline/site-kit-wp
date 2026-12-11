/**
 * `useWindowSize` hook tests.
 *
 * Site Kit by Google, Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Internal dependencies
 */
import { actHook as act, renderHook } from '@tests/js/test-utils';
import {
	getViewportWidth,
	setViewportWidth,
} from '@tests/js/viewport-utils';
import { useWindowSize } from './useWindowSize';

describe( 'useWindowSize', () => {
	let originalViewportWidth: number;
	let originalCurrentDescriptor: PropertyDescriptor | undefined;

	beforeEach( () => {
		originalViewportWidth = getViewportWidth();
		originalCurrentDescriptor = Object.getOwnPropertyDescriptor(
			global,
			'current'
		);
		jest.useFakeTimers();
	} );

	afterEach( () => {
		document.getElementById( 'current' )?.remove();

		if ( originalCurrentDescriptor ) {
			Object.defineProperty( global, 'current', originalCurrentDescriptor );
		} else {
			Reflect.deleteProperty( global, 'current' );
		}

		setViewportWidth( originalViewportWidth );
		jest.useRealTimers();
	} );

	function expectWidthToUpdate() {
		const { result } = renderHook( () => useWindowSize() );
		const updatedWidth = originalViewportWidth + 100;

		act( () => {
			setViewportWidth( updatedWidth );
			global.window.dispatchEvent( new Event( 'resize' ) );
			// Flush the 60 FPS throttle's trailing update.
			jest.advanceTimersByTime( 17 );
		} );

		expect( result.current[ 0 ] ).toBe( updatedWidth );
	}

	it( 'should update width when the window is resized', () => {
		expectWidthToUpdate();
	} );

	it( 'should update width when global.current is a plain object', () => {
		Object.defineProperty( global, 'current', {
			configurable: true,
			value: {},
		} );

		expectWidthToUpdate();
	} );

	it( 'should update width when an HTML element has id=current', () => {
		const element = document.createElement( 'div' );
		element.id = 'current';
		document.body.appendChild( element );

		// The named HTML element exposes `current` on the window in browsers.
		expect( 'current' in global ).toBe( true );

		expectWidthToUpdate();
	} );

	it( 'should update width on orientation change', () => {
		const { result } = renderHook( () => useWindowSize() );
		const updatedWidth = originalViewportWidth + 100;

		act( () => {
			setViewportWidth( updatedWidth );
			global.window.dispatchEvent( new Event( 'orientationchange' ) );
			jest.advanceTimersByTime( 17 );
		} );

		expect( result.current[ 0 ] ).toBe( updatedWidth );
	} );
} );
