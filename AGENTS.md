# Guide for agents and contributors

`MageOS_AdvancedWidgetIcons` adds the field type `icon` to `mage-os/module-advanced-widget` (AW). How to use it is in [README.md](README.md);
this file is for changing it. Finding, checking and printing icons is the job of `mage-os/module-icons`: changes to that belong there.

## Where things are

| Path | What it does |
| --- | --- |
| `etc/di.xml` | The icons of Hyvä for `mage-os/module-icons`, which knows nothing about Hyvä. For all areas: the storefront prints them |
| `etc/icon-tags/heroicons.json` | Search words for Heroicons, written by hand |
| `etc/adminhtml/di.xml` | Registers the field type in AW's `customFields`, for rows and single parameters |
| `view/adminhtml/templates/field/icon.phtml` | The template AW prints; passes its data to the block |
| `Block/Adminhtml/IconField.php`, `templates/field/icon/input.phtml` | The HTML of a field |
| `Model/FieldConfig.php` | Which sets and icons a field offers (keys `sets`, `icons` and `default_set`) |
| `Controller/Adminhtml/Icon/Set.php`, `Named.php` | Icons as JSON: of one set, or by name |
| `view/adminhtml/web/js/field/icon.js` | The field in the form; the part that knows AW |
| `view/adminhtml/web/js/icon-picker.js` | The slide-out with search and grid; knows nothing about widgets |
| `view/adminhtml/web/js/icon-source.js` | Requests every set and icon once per page |
| `view/adminhtml/web/css/source/_module.less` | Styles |

## Rules

- **The saved value is only the name of the icon** (`lucide/heart`). No SVG and no path in content.
- **Draw icons in the admin as `<img src="data:image/svg+xml,…">`**, never as inline SVG. Names, tags and labels are set as text, not as HTML.
- **Don't escape the brackets of field names** in `input.phtml`: AW looks for `<name>[<%- data.index %>][<field>]` in this HTML to turn a row field
  into a single parameter. The names come from the code of the widget, not from the editor.
- **The controllers stay POST with the ACL of widgets**: `Magento_Widget::widget_instance` or `MageOS_PageBuilderWidget::widget`.
- **Keep all ways to edit working:** the CMS Widget element of Page Builder, the Insert Widget dialog and Content > Widgets; there a row, the "Edit
  Row" modal and a single parameter.
- **After setting the value in JavaScript trigger `change`**, so AW saves it and updates `visible_if`. AW sets it with `changeValue`, and the field draws
  itself again.
- **Style for more than one admin theme.** Don't rely on the look of `Magento/backend` only.
- An unknown set throws an exception in developer mode and is skipped in production.

## Good to know

- Hyvä is optional: no PHP dependency on `Hyva_Theme`. Its icons have the same names as in Hyvä itself, and its Lucide version (0.563.0) is the one of
  `mage-os/module-icons`.
- The templates are rendered by `mage/template` in the browser: `<%- data.x %>` is not PHP.
- The picker draws 240 icons at a time while scrolling. All sets together are about 2400 icons.
- New texts go into `i18n/en_US.csv` and `i18n/it_IT.csv`.
- JavaScript has no automated tests here: try a change in the browser, in every way to edit named above.

## Checks

In a clone of the module, outside of a store:

```bash
composer install   # needs mage-os/module-icons and mage-os/module-advanced-widget 2.0, see the README
vendor/bin/phpcs -s
vendor/bin/phpstan analyse
vendor/bin/phpunit
```

All three have to pass without warnings. In a store the unit tests run with
`vendor/bin/phpunit -c dev/tests/unit/phpunit.xml.dist <module>/Test/Unit`. Don't leave the `vendor` folder of the module inside a store:
`setup:di:compile` would scan it.

## Conventions

- PHP 8.2 to 8.5, `declare(strict_types=1)`, Magento2 coding standard with lines of up to 120 characters, PHPStan level 8.
- Tests with a data provider have the `@dataProvider` annotation and the PHPUnit attribute: Magento 2.4.7 to 2.4.9 use different PHPUnit versions.
- Comments and documentation are in plain English and say why, not what.
- A change that users or developers notice gets a line in `CHANGELOG.md` under "Unreleased", and the README is updated.
