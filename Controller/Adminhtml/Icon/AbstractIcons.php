<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Controller\Adminhtml\Icon;

use MageOS\Icons\Model\IconCatalog;
use Magento\Backend\App\Action;
use Magento\Backend\App\Action\Context;
use Magento\Framework\App\Action\HttpPostActionInterface;
use Magento\Framework\Controller\Result\Json;
use Magento\Framework\Controller\Result\JsonFactory;

/**
 * Icons as JSON for the icon fields, for who can edit widgets
 */
abstract class AbstractIcons extends Action implements HttpPostActionInterface
{
    public const ADMIN_RESOURCE = 'Magento_Widget::widget_instance';

    /**
     * @param Context $context
     * @param JsonFactory $resultJsonFactory
     * @param IconCatalog $catalog
     */
    public function __construct(
        Context $context,
        private readonly JsonFactory $resultJsonFactory,
        protected readonly IconCatalog $catalog
    ) {
        parent::__construct($context);
    }

    /**
     * Content > Widgets, or the CMS Widget element of mage-os/module-page-builder-widget (when it is installed)
     *
     * @return bool
     */
    protected function _isAllowed()
    {
        return parent::_isAllowed() || $this->_authorization->isAllowed('MageOS_PageBuilderWidget::widget');
    }

    /**
     * The icons as JSON
     *
     * @return Json
     */
    public function execute(): Json
    {
        return $this->resultJsonFactory->create()->setData($this->getIcons());
    }

    /**
     * The requested icons
     *
     * @return array<int,array<string,mixed>>
     */
    abstract protected function getIcons(): array;
}
