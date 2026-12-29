/**
 * Phone, WhatsApp, Contact Form 7 and WS Form conversion triggers.
 *
 * No dependencies, no build step. Reads the configuration the plugin printed
 * into the page head, and refuses to do anything without it.
 */
( function () {
	'use strict';

	var config = window.admiralTagConfig;
	if ( ! config || ! config.conversion_id || ! config.label || ! config.triggers ) {
		return;
	}

	var sent = {};

	/**
	 * Report one conversion, at most once per page view per kind.
	 *
	 * @param {string} kind Which trigger fired.
	 */
	function fire( kind ) {
		if ( sent[ kind ] || typeof window.gtag !== 'function' ) {
			return;
		}
		sent[ kind ] = true;
		window.gtag( 'event', 'conversion', {
			send_to: config.conversion_id + '/' + config.label
		} );
	}

	if ( config.triggers.tel || config.triggers.whatsapp ) {
		document.addEventListener( 'click', function ( event ) {
			var link = event.target && event.target.closest
				? event.target.closest( 'a' )
				: null;
			if ( ! link || ! link.href ) {
				return;
			}
			var href = String( link.href ).toLowerCase();
			if ( config.triggers.tel && 0 === href.indexOf( 'tel:' ) ) {
				fire( 'phone' );
			} else if ( config.triggers.whatsapp && (
				href.indexOf( 'wa.me' ) > -1 ||
				href.indexOf( 'api.whatsapp.com' ) > -1 ||
				0 === href.indexOf( 'whatsapp:' ) ) ) {
				fire( 'whatsapp' );
			}
		}, true );
	}

	if ( config.triggers.cf7 ) {
		document.addEventListener( 'wpcf7mailsent', function () {
			fire( 'form' );
		}, false );
	}

	// WS Form announces through jQuery, which it always loads, and says
	// "submit-success" only once the server has accepted the form.
	if ( config.triggers.wsform && window.jQuery ) {
		window.jQuery( document ).on( 'wsf-submit-success', function () {
			fire( 'form' );
		} );
	}
}() );
