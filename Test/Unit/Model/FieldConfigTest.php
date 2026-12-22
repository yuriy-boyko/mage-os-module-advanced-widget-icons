<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Test\Unit\Model;

use MageOS\AdvancedWidgetIcons\Model\FieldConfig;
use MageOS\Icons\Model\IconSets;
use Magento\Backend\Model\UrlInterface;
use Magento\Framework\App\State;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\Module\Manager;
use PHPUnit\Framework\TestCase;

class FieldConfigTest extends TestCase
{
    public function testOffersAllSetsThatAreNotDisabled(): void
    {
        $config = $this->getConfig([]);

        $this->assertSame(['lucide', 'theme'], array_column($config['sets'], 'code'));
        $this->assertSame([], $config['icons']);
        $this->assertSame('advanced_widget_icons/icon/set', $config['setUrl']);
    }

    public function testAFieldLimitsTheSets(): void
    {
        $config = $this->getConfig(['sets' => ['theme', 'off']]);
        $this->assertSame([['code' => 'theme', 'label' => 'Theme']], $config['sets']);
        $this->assertSame([], $this->getConfig(['sets' => ['off']])['sets'], 'a disabled set stays disabled');
    }

    public function testAFieldWithAFixedList(): void
    {
        $config = $this->getConfig(['icons' => ['lucide/heart', 'off/x', 'my-icon']]);

        $this->assertSame(['lucide/heart', 'my-icon'], $config['icons']);
        $this->assertSame([], $config['sets']);
        $config = $this->getConfig(['icons' => ['off/x']]);
        $this->assertSame([[], []], [$config['sets'], $config['icons']], 'not all icons instead');
    }

    public function testAnUnknownSet(): void
    {
        $this->assertSame([], $this->getConfig(['sets' => ['typo']], State::MODE_PRODUCTION)['sets']);
        $this->expectException(LocalizedException::class);
        $this->getConfig(['sets' => ['typo']]);
    }

    public function testTheSetShownFirst(): void
    {
        $this->assertSame('', $this->getConfig([])['defaultSet']);
        $this->assertSame('theme', $this->getConfig(['default_set' => 'theme'])['defaultSet']);
        $this->assertCount(2, $this->getConfig(['default_set' => 'theme'])['sets'], 'the others are still offered');
        $this->assertSame('', $this->getConfig(['default_set' => 'off'])['defaultSet'], 'a disabled set');
        $config = $this->getConfig(['default_set' => 'theme', 'sets' => ['lucide']]);
        $this->assertSame('', $config['defaultSet'], 'a set the field does not offer');
        $config = $this->getConfig(['default_set' => 'theme', 'icons' => ['my-icon']]);
        $this->assertSame('', $config['defaultSet'], 'a fixed list has no sets');
    }

    public function testAnUnknownSetShownFirst(): void
    {
        $this->assertSame('', $this->getConfig(['default_set' => 'typo'], State::MODE_PRODUCTION)['defaultSet']);
        $this->expectException(LocalizedException::class);
        $this->getConfig(['default_set' => 'typo']);
    }

    /**
     * @param array<string,mixed> $field
     * @param string $mode
     * @return array<string,mixed>
     */
    private function getConfig(array $field, string $mode = State::MODE_DEVELOPER): array
    {
        $manager = $this->createStub(Manager::class);
        $manager->method('isEnabled')->willReturn(true);
        $state = $this->createStub(State::class);
        $state->method('getMode')->willReturn($mode);
        $url = $this->createStub(UrlInterface::class);
        $url->method('getUrl')->willReturnArgument(0);
        $sets = new IconSets($manager, [
            'lucide' => ['label' => 'Lucide', 'path' => 'svg/lucide', 'sortOrder' => 1],
            'off' => ['path' => 'svg/off', 'disabled' => true],
            'theme' => ['label' => 'Theme', 'prefix' => '', 'path' => 'svg'],
        ]);
        return (new FieldConfig($sets, $url, $state))->get('icon', ['type' => 'icon'] + $field);
    }
}
