/**
 * The icons of the page's fields: every set and every icon is requested once.
 *
 * An icon is {name, set, svg, tags, themes}, see MageOS\Icons\Model\IconCatalog.
 */
define(['jquery'], function ($) {
    'use strict';

    var LIMIT = 500,
        // promises, by set
        sets = {},
        // {promise, icon} by name; icon is null when there is none
        icons = {},
        waiting = null;

    /**
     * @param {String} url
     * @param {Object} data
     * @returns {Promise}
     */
    function request(url, data) {
        return $.ajax({url: url, type: 'POST', dataType: 'json', data: $.extend({'form_key': window.FORM_KEY}, data)})
            .then(function (result) {
                // an expired session answers with an object
                return Array.isArray(result) ? result : $.Deferred().reject();
            });
    }

    /**
     * Requests the icons asked for in this moment together: a form asks once for each of its fields
     *
     * @param {String} url
     * @param {String} name
     * @returns {Promise}
     */
    function requestTogether(url, name) {
        var batch = waiting;

        if (!batch || batch.url !== url || batch.names.length >= LIMIT) {
            batch = waiting = {url: url, names: [], result: $.Deferred()};
            setTimeout(function () {
                if (waiting === batch) {
                    waiting = null;
                }
                request(url, {icons: batch.names.join(',')}).then(batch.result.resolve, batch.result.reject);
            }, 0);
        }
        batch.names.push(name);

        return batch.result.promise();
    }

    return {
        /**
         * @param {String} url
         * @param {String} code
         * @returns {Promise} of the icons of a set
         */
        set: function (url, code) {
            if (!Object.prototype.hasOwnProperty.call(sets, code)) {
                sets[code] = request(url, {set: code});
                sets[code].fail(function () {
                    delete sets[code];
                });
            }

            return sets[code];
        },

        /**
         * @param {String} url
         * @param {String} name
         * @returns {Promise} of the icon, or null when there is none
         */
        icon: function (url, name) {
            if (!Object.prototype.hasOwnProperty.call(icons, name)) {
                icons[name] = requestTogether(url, name).then(function (found) {
                    return found.filter(function (icon) {
                        return icon.name === name;
                    })[0] || null;
                });
                icons[name].fail(function () {
                    delete icons[name];
                });
            }

            return icons[name];
        },

        /**
         * An icon that is known already, chosen in the picker
         *
         * @param {Object} icon
         */
        add: function (icon) {
            icons[icon.name] = $.Deferred().resolve(icon).promise();
        },

        /**
         * The drawing as an image and not as inline SVG: scripts don't run in it and ids of two icons can't be mixed up
         *
         * @param {Object} icon
         * @returns {jQuery}
         */
        image: function (icon) {
            return $('<img alt="" width="24" height="24">')
                .attr('src', 'data:image/svg+xml,' + encodeURIComponent(icon.svg));
        }
    };
});
