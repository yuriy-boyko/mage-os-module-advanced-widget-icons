<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Controller\Adminhtml\Icon;

/**
 * Icons by name: the chosen ones of the fields in a form, and those of a field with a fixed list
 */
class Named extends AbstractIcons
{
    private const LIMIT = 1000;

    /**
     * @inheritdoc
     */
    protected function getIcons(): array
    {
        $names = $this->getRequest()->getParam('icons');

        // one text, so PHP's max_input_vars doesn't cut the list
        return is_string($names)
            ? $this->catalog->getIcons(array_slice(explode(',', $names), 0, self::LIMIT))
            : [];
    }
}
