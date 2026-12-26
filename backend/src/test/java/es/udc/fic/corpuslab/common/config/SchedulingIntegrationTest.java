package es.udc.fic.corpuslab.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.test.context.ActiveProfiles;

import es.udc.fic.corpuslab.AbstractIntegrationTest;

@SpringBootTest
@ActiveProfiles("test")
class SchedulingIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private TaskScheduler taskScheduler;

    @Test
    void aLongTaskShouldNotDelayTheOthers() throws InterruptedException {
        CountDownLatch releaseLongTask = new CountDownLatch(1);
        CountDownLatch longTaskStarted = new CountDownLatch(1);
        CountDownLatch otherTaskFinished = new CountDownLatch(1);
        try {
            taskScheduler.schedule(() -> {
                longTaskStarted.countDown();
                awaitQuietly(releaseLongTask);
            }, Instant.now());
            assertThat(longTaskStarted.await(10, TimeUnit.SECONDS)).isTrue();

            taskScheduler.schedule(otherTaskFinished::countDown, Instant.now());

            assertThat(otherTaskFinished.await(10, TimeUnit.SECONDS)).isTrue();
        } finally {
            releaseLongTask.countDown();
        }
    }

    private void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(30, TimeUnit.SECONDS);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }
}
