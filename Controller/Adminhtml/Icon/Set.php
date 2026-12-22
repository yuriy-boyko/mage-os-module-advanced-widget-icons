<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Controller\Adminhtml\Icon;

/**
 * All icons of a set
 */
class Set extends AbstractIcons
{
    /**
     * @inheritdoc
     */
    protected function getIcons(): array
    {
        $code = $this->getRequest()->getParam('set');

        return is_string($code) ? $this->catalog->getSet($code) : [];
    }
}
