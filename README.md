# Icon field for Advanced Widget

Adds the field type `icon` to [mage-os/module-advanced-widget](https://github.com/mage-os-lab/module-advanced-widget): the editor picks an icon from a searchable
grid. It works as a single widget parameter and in repeatable rows, for Hyvä, Luma and other themes.

The icons come from `mage-os/module-icons`: Lucide and the SVG files of your theme. When Hyvä is installed, this module adds its Heroicons
(`heroicons/outline/heart`, `heroicons/solid/heart`) and uses its own Lucide files.

## Requirements

- Mage-OS or Magento Open Source 2.4.7 or newer, PHP 8.2 to 8.5
- `mage-os/module-advanced-widget` 2.0 and `mage-os/module-icons`

## Installation

```bash
composer require mage-os/module-advanced-widget-icons
bin/magento module:enable MageOS_Icons MageOS_AdvancedWidgetIcons
bin/magento setup:upgrade
```

In production deploy the static content again: the picker has its own admin styles.

Until the packages are published, install them from GitHub. `mage-os/module-advanced-widget` 2.0 has to be available as well:

```bash
composer config repositories.mageos-icons vcs https://github.com/yuriy-boyko/mage-os-module-icons
composer config repositories.mageos-advanced-widget-icons vcs https://github.com/yuriy-boyko/mage-os-module-advanced-widget-icons
composer require "mage-os/module-icons:dev-main as 0.1.0" "mage-os/module-advanced-widget-icons:dev-main as 0.1.0"
```

## For editors

An icon field is part of a widget. Open the widget in the CMS Widget element of Page Builder, with **Insert Widget**, or in
**Content > Widgets**.

![A widget with a single icon and an icon in a row](docs/images/icon-field.webp)

1. Click **Select Icon**.
2. Type what you look for, in English: `wishlist` finds the heart, `delivery` the truck. The list next to the search shows one set only,
   and the search looks only in that set: choose **All sets** when you don't find an icon.
3. Click an icon. The picker closes and the field shows it.
4. Save the widget and the page.

![The icon picker with a search](docs/images/icon-picker.webp)

- **Change an icon:** click **Select Icon** again.
- **Remove it:** click the bin next to its name.
- **Keyboard:** Tab goes from the search to the icons, the arrow keys move between them, Enter chooses, Esc closes.
- The icon you need is missing? A developer can add it to the theme as an SVG file.

A field can show a note next to the icon:

| Note | Meaning | What to do |
| --- | --- | --- |
| Only in: Vendor/theme | Other themes of the shop don't have the icon and print nothing | Fine when the page is only for that theme. Otherwise choose another icon |
| No longer offered | The field doesn't offer the icon any more. The shop still prints it | Nothing, or choose another icon |
| Icon not found | No theme has the icon, or its file was refused. The shop prints nothing | Choose another icon, or ask a developer (the reason is in `var/log/system.log`) |

## In repeatable rows

```php
class Usps extends \MageOS\AdvancedWidget\Block\WidgetField\Rows
{
    protected $rows = [
        'icon' => ['type' => 'icon', 'label' => 'Icon', 'required' => true, 'preview' => true],
        'title' => ['type' => 'text', 'label' => 'Title', 'preview' => true],
    ];
}
```

`required`, `preview`, `default`, `visible_if` and the other keys of Advanced Widget work as with every field type.

## As a widget parameter

```xml
<parameter name="icon" xsi:type="block" visible="true" required="true" sort_order="10">
    <label translate="true">Icon</label>
    <block class="MageOS\AdvancedWidget\Block\WidgetField\Field">
        <data>
            <item name="field" xsi:type="array">
                <item name="type" xsi:type="string">icon</item>
            </item>
        </data>
    </block>
</parameter>
```

## Which icons can be chosen

A field offers every icon set that is enabled, and the picker opens with all of them. Change this with these keys:

| Key | Example | Meaning |
| --- | --- | --- |
| `sets` | `['lucide', 'theme']` | Only these sets: `lucide`, `heroicons-outline`, `heroicons-solid`, `theme` or your own |
| `icons` | `['lucide/truck', 'my-icon']` | Only these icons. The other two keys have no effect then |
| `default_set` | `'theme'` | The picker opens with this set; the editor can switch to the others. It also opens faster, since only this set is loaded |

In `widget.xml` `sets` and `icons` are arrays, `default_set` is a string:

```xml
<item name="sets" xsi:type="array">
    <item name="0" xsi:type="string">lucide</item>
    <item name="1" xsi:type="string">theme</item>
</item>
<item name="default_set" xsi:type="string">theme</item>
```

When the set of `default_set` is disabled, or not one of `sets`, the picker opens with all sets. In developer mode an unknown set in `sets` or
`default_set` is an error.

To turn a set off for the whole shop, or to add one, see the README of `mage-os/module-icons`.

## Print the icon

The saved value is the name of the icon, e.g. `lucide/heart`:

```php
class Usp extends \MageOS\AdvancedWidget\Block\Widgets\AbstractColumns
{
    public function __construct(
        \Magento\Widget\Helper\Conditions $conditionsHelper,
        \Magento\Framework\View\Element\Template\Context $context,
        private readonly \MageOS\Icons\ViewModel\Icons $icons,
        array $data = []
    ) {
        parent::__construct($conditionsHelper, $context, $data);
    }

    public function getIconHtml(string $icon): string
    {
        return $this->icons->renderHtml($icon, 'usp-icon', 32, 32);
    }
}
```

```php
<?= /* @noEscape */ $block->getIconHtml($block->getText('icon')) ?>
<?php foreach ($block->getRepeatableField('repeatable_items') as $row): ?>
    <?= /* @noEscape */ $block->getIconHtml((string)($row['icon'] ?? '')) ?>
<?php endforeach; ?>
```

## Development

Working on the code, also with an AI agent: read [AGENTS.md](AGENTS.md) first. Security problems: [SECURITY.md](SECURITY.md).

## Licence

MIT, see [LICENSE](LICENSE).
