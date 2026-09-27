/**
 * Field checking on the settings screen.
 *
 * Error prevention, heuristic 5: the two formats are checked as somebody
 * leaves the field, so a mistake is caught while the Google Ads tab is still
 * open — not after a save, a redirect, and a hunt back through Google Ads for
 * a value they already had.
 *
 * This is a convenience, never a gate. The server checks the same two
 * patterns from the same two constants, so turning JavaScript off loses the
 * early warning and nothing else. Submission is never blocked here: a
 * validator that refuses to submit is a validator that can trap somebody
 * whose value is legitimate and whose pattern we guessed wrong.
 */
( function () {
	'use strict';

	var rules = window.admiralCtgaRules;
	if ( ! rules ) {
		return;
	}

	var patterns = {
		id: new RegExp( rules.id ),
		label: new RegExp( rules.label )
	};
	var messages = { id: rules.idError, label: rules.lblError };

	/**
	 * The error paragraph belonging to a field, created on first use.
	 */
	function slotFor( input ) {
		var id = input.id + '-live-error';
		var slot = document.getElementById( id );
		if ( ! slot ) {
			slot = document.createElement( 'p' );
			slot.id = id;
			slot.className = 'admiral-ctga__error';
			slot.setAttribute( 'role', 'alert' );
			slot.hidden = true;
			// The warning icon is drawn by CSS (.admiral-ctga__error::before),
			// so nothing here ever assigns markup — only text.
			slot.appendChild( document.createElement( 'span' ) );
			input.parentNode.appendChild( slot );
		}
		return slot;
	}

	function describedBy( input, errorId, on ) {
		var value = ( input.getAttribute( 'aria-describedby' ) || '' )
			.split( /\s+/ )
			.filter( function ( token ) {
				return token && token !== errorId;
			} );
		if ( on ) {
			value.push( errorId );
		}
		if ( value.length ) {
			input.setAttribute( 'aria-describedby', value.join( ' ' ) );
		} else {
			input.removeAttribute( 'aria-describedby' );
		}
	}

	function check( input, kind ) {
		var raw = input.value.trim();
		var slot = slotFor( input );
		// The ID is stored upper-cased, so "aw-123..." is a correct answer
		// typed in lower case, not a mistake. The label is case-sensitive.
		var subject = kind === 'id' ? raw.toUpperCase() : raw;
		// Empty is not an error: it is how somebody turns this off.
		var bad = raw !== '' && ! patterns[ kind ].test( subject );
		slot.hidden = ! bad;
		slot.querySelector( 'span' ).textContent = bad ? messages[ kind ] : '';
		if ( bad ) {
			input.setAttribute( 'aria-invalid', 'true' );
		} else {
			input.removeAttribute( 'aria-invalid' );
		}
		describedBy( input, slot.id, bad );
	}

	/**
	 * People paste "AW-123456789/AbC-D_efGh" into the ID box, because that is
	 * the one value Google shows them. Split it across the two fields rather
	 * than refusing it: the intent is unambiguous and the alternative is a
	 * correct-looking error message for somebody who did nothing wrong.
	 */
	function splitPastedPair( input ) {
		var parts = input.value.trim().split( '/' );
		if ( parts.length !== 2 || ! patterns.id.test( parts[ 0 ].toUpperCase() ) ) {
			return false;
		}
		var label = document.getElementById( 'admiral-ctga-label' );
		if ( ! label || ! patterns.label.test( parts[ 1 ] ) ) {
			return false;
		}
		input.value = parts[ 0 ].toUpperCase();
		if ( label.value.trim() === '' || label.value.trim() === parts[ 1 ] ) {
			label.value = parts[ 1 ];
			check( label, 'label' );
		}
		return true;
	}

	document.addEventListener( 'DOMContentLoaded', function () {
		var fields = document.querySelectorAll( '[data-admiral-check]' );
		Array.prototype.forEach.call( fields, function ( input ) {
			var kind = input.getAttribute( 'data-admiral-check' );
			if ( ! patterns[ kind ] ) {
				return;
			}
			input.addEventListener( 'blur', function () {
				if ( kind === 'id' ) {
					splitPastedPair( input );
				}
				check( input, kind );
			} );
			// Typing a correction should clear the complaint straight away;
			// it should not start complaining mid-word.
			input.addEventListener( 'input', function () {
				if ( input.getAttribute( 'aria-invalid' ) === 'true' ) {
					check( input, kind );
				}
			} );
		} );
	} );
} )();
