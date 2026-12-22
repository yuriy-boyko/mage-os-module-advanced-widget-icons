<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Model;

use MageOS\Icons\Model\IconSet;
use MageOS\Icons\Model\IconSets;
use Magento\Backend\Model\UrlInterface;
use Magento\Framework\App\State;
use Magento\Framework\Exception\LocalizedException;

/**
 * Which icons a field offers and where its script (js/field/icon.js) gets them
 */
class FieldConfig
{
    /**
     * @param IconSets $iconSets
     * @param UrlInterface $url
     * @param State $state
     */
    public function __construct(
        private readonly IconSets $iconSets,
        private readonly UrlInterface $url,
        private readonly State $state
    ) {
    }

    /**
     * The config of a field
     *
     * @param string $name
     * @param array<string,mixed> $field the field's definition; "sets" limits the sets, "icons" allows only these,
     *     "default_set" is the set the picker shows first
     * @return array{
     *     sets: array<int,array{code:string,label:string}>,
     *     defaultSet: string,
     *     icons: string[],
     *     setUrl: string,
     *     iconsUrl: string
     * }
     * @throws LocalizedException
     */
    public function get(string $name, array $field): array
    {
        $icons = $this->getList($field, 'icons');

        // a field with a list of icons has no sets, also when none of its icons can be used
        $sets = $icons === [] ? $this->getSets($name, $this->getList($field, 'sets')) : [];
        return [
            'sets' => $sets,
            'defaultSet' => $this->getDefaultSet($name, $field, $sets),
            'icons' => $this->getOfferedIcons($icons),
            'setUrl' => $this->url->getUrl('advanced_widget_icons/icon/set'),
            'iconsUrl' => $this->url->getUrl('advanced_widget_icons/icon/named'),
        ];
    }

    /**
     * The sets with these codes, or all
     *
     * @param string $name of the field
     * @param string[] $codes
     * @return array<int,array{code:string,label:string}>
     * @throws LocalizedException
     */
    private function getSets(string $name, array $codes): array
    {
        $sets = $this->iconSets->getOffered();
        foreach ($codes as $code) {
            $this->checkSet($name, $code);
        }
        if ($codes !== []) {
            $sets = array_intersect_key($sets, array_flip($codes));
        }

        return array_values(array_map(
            static fn (IconSet $set): array => ['code' => $set->code, 'label' => (string)__($set->label)],
            $sets
        ));
    }

    /**
     * The set the picker shows first; none is all sets, also when the field doesn't offer the set
     *
     * @param string $name of the field
     * @param array<string,mixed> $field
     * @param array<int,array{code:string,label:string}> $sets the offered ones
     * @return string
     * @throws LocalizedException
     */
    private function getDefaultSet(string $name, array $field, array $sets): string
    {
        $code = $field['default_set'] ?? '';
        if (!is_string($code) || $code === '') {
            return '';
        }
        $this->checkSet($name, $code);
        return in_array($code, array_column($sets, 'code'), true) ? $code : '';
    }

    /**
     * Shows a typo to the developer: it would silently leave the set out
     *
     * @param string $name of the field
     * @param string $code
     * @return void
     * @throws LocalizedException
     */
    private function checkSet(string $name, string $code): void
    {
        if (!$this->iconSets->isKnown($code) && $this->state->getMode() === State::MODE_DEVELOPER) {
            throw new LocalizedException(__('The icon field "%1" has the unknown set "%2".', $name, $code));
        }
    }

    /**
     * The icons without those of disabled sets
     *
     * @param string[] $icons
     * @return string[]
     */
    private function getOfferedIcons(array $icons): array
    {
        $sets = $this->iconSets->getOffered();

        return array_values(array_filter($icons, function (string $icon) use ($sets): bool {
            $set = $this->iconSets->getSetOf($icon);

            return $set !== null && isset($sets[$set->code]);
        }));
    }

    /**
     * A key of the field with a list of texts
     *
     * @param array<string,mixed> $field
     * @param string $key
     * @return string[]
     */
    private function getList(array $field, string $key): array
    {
        return array_values(array_filter((array)($field[$key] ?? []), 'is_string'));
    }
}
