<?php
declare(strict_types=1);

namespace MageOS\AdvancedWidgetIcons\Test\Unit;

use PHPUnit\Framework\TestCase;

class IconTagsTest extends TestCase
{
    public function testEveryHeroiconHasTags(): void
    {
        $file = dirname(__DIR__, 2) . '/etc/icon-tags/heroicons.json';
        $tags = json_decode((string)file_get_contents($file), true, 4, JSON_THROW_ON_ERROR);

        $this->assertCount(230, array_filter($tags));
    }
}
