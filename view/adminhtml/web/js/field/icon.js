/**
 * Icon fields of mage-os/module-advanced-widget, in a rows table, in its "Edit Row" modal and as a single parameter.
 *
 * The hidden input keeps the name of the icon ("lucide/heart"); the field is always drawn from it.
 */
define([
    'jquery',
    'mage/translate',
    'MageOS_AdvancedWidgetIcons/js/icon-source',
    'MageOS_AdvancedWidgetIcons/js/icon-picker'
], function ($, $t, source, iconPicker) {
    'use strict';

    // rows tables whose listeners are registered, by rendering id
    var bound = {};

    /**
     * @param {jQuery} $input
     * @returns {Object} see IconField::getConfigJson()
     */
    function configOf($input) {
        return $input.closest('.mageos-icon-field').data('iconConfig');
    }

    /**
     * @param {HTMLElement} element
     * @returns {jQuery} the hidden input of the field an element is in
     */
    function inputOf(element) {
        return $(element).closest('.mageos-icon-field').children('.mageos-icon-input');
    }

    /**
     * @param {Object} config
     * @param {Object} icon
     * @returns {Boolean}
     */
    function isOffered(config, icon) {
        return config.icons.indexOf(icon.name) !== -1 || config.sets.some(function (set) {
            return set.code === icon.set;
        });
    }

    /**
     * Draws a field from the value of its input
     *
     * @param {jQuery} $input
     */
    function draw($input) {
        var $field = $input.closest('.mageos-icon-field'),
            $preview = $field.find('.mageos-icon-preview').empty(),
            $name = $field.find('.mageos-icon-name'),
            value = String($input.val() || ''),
            config = configOf($input);

        $field.children('.mageos-icon-chosen').toggle(value !== '');
        $name.text(value);
        if (!value) {
            return;
        }
        source.icon(config.iconsUrl, value).done(function (icon) {
            var note = '';

            // changed in the meantime
            if ($input.val() !== value) {
                return;
            }
            if (!icon) {
                note = $t('Icon not found');
            } else {
                $preview.empty().append(source.image(icon));
                if (!isOffered(config, icon)) {
                    note = $t('No longer offered');
                } else if (icon.themes.length) {
                    note = $t('Only in: %1').replace('%1', icon.themes.join(', '));
                }
            }
            $name.text(value).append(note ? $('<small></small>').text(note) : null);
        });
    }

    /**
     * @param {jQuery} $input
     * @param {String} value
     */
    function change($input, value) {
        $input.val(value).attr('value', value);
        if (value) {
            // the message of a field without an icon
            $input.removeClass('mage-error').siblings('label.mage-error').remove();
        }
        draw($input);
        $input.trigger('change');
    }

    /**
     * Opens the picker of a field; it is created for the field when it is needed
     *
     * @param {HTMLElement} button
     */
    function openPicker(button) {
        var $input = inputOf(button),
            config = configOf($input),
            open = $input.data('mageosIconPicker');

        if (!open) {
            open = iconPicker({
                sets: config.sets,
                defaultSet: config.defaultSet,
                load: function (code) {
                    return config.icons.length
                        ? $.when.apply($, config.icons.map(function (name) {
                            return source.icon(config.iconsUrl, name);
                        })).then(function () {
                            return Array.prototype.slice.call(arguments).filter(Boolean);
                        })
                        : source.set(config.setUrl, code);
                },
                selected: function () {
                    return $input.val();
                },
                apply: function (icon) {
                    source.add(icon);
                    change($input, icon.name);
                }
            });
            $input.data('mageosIconPicker', open);
        }
        open(button);
    }

    /**
     * Registers the listeners of a rows table, for its rows and its "Edit Row" modal
     *
     * @param {String} htmlId
     * @param {String} id
     */
    function bind(htmlId, id) {
        $('#' + htmlId + '_container').add('#mageos_row_editor_' + id)
            .on('click', '.mageos-icon-select', function () {
                openPicker(this);
            })
            .on('click', '.mageos-icon-remove', function () {
                change(inputOf(this), '');
                $(this).closest('.mageos-icon-field').children('.mageos-icon-select').trigger('focus');
            })
            // the value set by the "Edit Row" modal
            .on('changeValue', '.mageos-icon-input', function () {
                draw($(this));
            });
        // the modal's form is rendered
        $(window).on('mageos_row_modal_edit_' + htmlId, function (event, edit) {
            edit.modal.find('.mageos-icon-input').each(function () {
                draw($(this));
            });
        });
    }

    return function (htmlId, id, control, parameterName, data, index, isModal) {
        if (isModal || !(control.iconFields || []).length) {
            return;
        }
        if (!bound[id]) {
            bound[id] = true;
            bind(htmlId, id);
        }
        $('#' + htmlId + '_container').children('tr[data-id="' + index + '"]')
            .find('.mageos-icon-input').each(function () {
                draw($(this));
            });
    };
});
