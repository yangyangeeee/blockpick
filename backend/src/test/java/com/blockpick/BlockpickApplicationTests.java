package com.blockpick;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {"rone.import-on-startup=false", "trend.import-on-startup=false",
		"tour.import-on-startup=false"})
class BlockpickApplicationTests {

	@Test
	void contextLoads() {
	}

}
