package com.blockpick;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

// 테스트 중에는 외부 R-ONE API를 부르지 않음
@SpringBootTest(properties = "rone.import-on-startup=false")
class BlockpickApplicationTests {

	@Test
	void contextLoads() {
	}

}
