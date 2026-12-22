<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Block\Adminhtml;

use MageOS\AdvancedWidgetIcons\Model\FieldConfig;
use Magento\Backend\Block\Template;
use Magento\Backend\Block\Template\Context;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\Serialize\Serializer\Json;

/**
 * An icon field in a row, in the "Edit Row" modal or as a parameter
 *
 * Printed by field/icon.phtml, the template of the field type, which passes its own data on.
 */
class IconField extends Template
{
    /**
     * @var string
     */
    protected $_template = 'MageOS_AdvancedWidgetIcons::field/icon/input.phtml';

    /**
     * @param Context $context
     * @param FieldConfig $fieldConfig
     * @param Json $json
     * @param array<string,mixed> $data
     */
    public function __construct(
        Context $context,
        private readonly FieldConfig $fieldConfig,
        private readonly Json $json,
        array $data = []
    ) {
        parent::__construct($context, $data);
    }

    /**
     * What js/field/icon.js needs
     *
     * @return string JSON
     * @throws LocalizedException
     */
    public function getConfigJson(): string
    {
        return (string)$this->json->serialize(
            $this->fieldConfig->get($this->getFieldName(), (array)$this->getData('fieldData'))
        );
    }

    /**
     * The name of the field
     *
     * @return string
     */
    public function getFieldName(): string
    {
        return (string)$this->getData('fieldName');
    }

    /**
     * Whether an icon must be chosen
     *
     * @return bool
     */
    public function isRequired(): bool
    {
        return !empty($this->getData('fieldData')['required']);
    }
}
