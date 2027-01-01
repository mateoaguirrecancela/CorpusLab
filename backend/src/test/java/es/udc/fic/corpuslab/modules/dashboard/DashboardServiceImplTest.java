package es.udc.fic.corpuslab.modules.dashboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import es.udc.fic.corpuslab.modules.auth.api.AuthApiService;
import es.udc.fic.corpuslab.modules.auth.api.dtos.UserInfo;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardAnnotationTrendsDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardMetricsDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardProjectsDto;
import es.udc.fic.corpuslab.modules.project.api.ProjectApiService;
import es.udc.fic.corpuslab.modules.project.api.dtos.DailyAnnotationCountInfo;
import es.udc.fic.corpuslab.modules.project.api.dtos.UserProjectInfo;

@ExtendWith(MockitoExtension.class)
class DashboardServiceImplTest {

    @Mock
    private AuthApiService authApiService;

    @Mock
    private ProjectApiService projectApiService;

    private DashboardService dashboardService;

    @BeforeEach
    void setUp() {
        dashboardService = new DashboardServiceImpl(authApiService, projectApiService);
    }

    @Test
    void getMetricsShouldAggregatePendingAndActivityCounters() {
        Long userId = 7L;

        when(authApiService.findUserByEmail("annotator@example.com"))
                .thenReturn(new UserInfo(userId, "annotator@example.com", "Ann", "Otator"));
        when(projectApiService.findActiveProjectsByUserId(userId)).thenReturn(List.of(
                project(100L, 11L, "2026-05-01T10:15:30Z"),
                project(101L, 12L, "2026-05-02T10:15:30Z")));
        when(projectApiService.countPendingAnnotations(100L, userId)).thenReturn(1L);
        when(projectApiService.countPendingAnnotations(101L, userId)).thenReturn(0L);
        when(projectApiService.countAnnotationsUpdatedBetween(eq(userId), any(), any())).thenReturn(5L, 3L);
        when(projectApiService.countActiveWarnings(userId)).thenReturn(2L);
        when(projectApiService.countActiveWarningsMarkedSince(eq(userId), any())).thenReturn(1L);

        DashboardMetricsDto metrics = dashboardService.getMetrics("annotator@example.com");

        assertThat(metrics.activeProjects()).isEqualTo(2L);
        assertThat(metrics.activeResearchGroups()).isEqualTo(2L);
        assertThat(metrics.annotationsToday()).isEqualTo(5L);
        assertThat(metrics.annotationsYesterday()).isEqualTo(3L);
        assertThat(metrics.pendingAnnotations()).isEqualTo(1L);
        assertThat(metrics.pendingProjects()).isEqualTo(1L);
        assertThat(metrics.openAlerts()).isEqualTo(2L);
        assertThat(metrics.alertsSinceYesterday()).isEqualTo(1L);
    }

    @Test
    void getAnnotationTrendsShouldReturnEmptyPayloadWhenNoSeriesIsProduced() {
        Long userId = 7L;
        when(authApiService.findUserByEmail("annotator@example.com"))
                .thenReturn(new UserInfo(userId, "annotator@example.com", "Ann", "Otator"));
        when(projectApiService.findDailyAnnotationCounts(eq(userId), any(), any()))
                .thenReturn(List.of(
                        new DailyAnnotationCountInfo(null, "Invalid", LocalDate.now(ZoneOffset.UTC), 2L),
                        new DailyAnnotationCountInfo(10L, "Invalid", null, 4L)));

        DashboardAnnotationTrendsDto trends = dashboardService.getAnnotationTrends("annotator@example.com");

        assertThat(trends.series()).isEmpty();
        assertThat(trends.data()).isEmpty();
    }

    @Test
    void getAnnotationTrendsShouldBuildSeriesAndSevenDayTimeline() {
        Long userId = 7L;
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate firstDay = today.minusDays(6);
        LocalDate middleDay = today.minusDays(2);

        when(authApiService.findUserByEmail("annotator@example.com"))
                .thenReturn(new UserInfo(userId, "annotator@example.com", "Ann", "Otator"));
        when(projectApiService.findDailyAnnotationCounts(eq(userId), any(), any()))
                .thenReturn(List.of(
                        new DailyAnnotationCountInfo(11L, "Group One", firstDay, 3L),
                        new DailyAnnotationCountInfo(12L, "Group Two", middleDay, 5L),
                        new DailyAnnotationCountInfo(11L, "Group One", middleDay, 2L)));

        DashboardAnnotationTrendsDto trends = dashboardService.getAnnotationTrends("annotator@example.com");

        assertThat(trends.series()).hasSize(2);
        assertThat(trends.series().get(0).dataKey()).isEqualTo("researchGroup11");
        assertThat(trends.series().get(0).name()).isEqualTo("Group One");
        assertThat(trends.series().get(0).color()).isEqualTo("#312e81");
        assertThat(trends.series().get(1).dataKey()).isEqualTo("researchGroup12");
        assertThat(trends.series().get(1).color()).isEqualTo("#047857");

        assertThat(trends.data()).hasSize(7);
        assertThat(trends.data().get(0).isoDate()).isEqualTo(firstDay);
        assertThat(trends.data().get(6).isoDate()).isEqualTo(today);
        assertThat(trends.data().get(0).values()).containsEntry("researchGroup11", 3L);
        assertThat(trends.data().get(4).values())
                .containsEntry("researchGroup11", 2L)
                .containsEntry("researchGroup12", 5L);
    }

    @Test
    void getProjectsShouldSortRecentAndAdvancedViews() {
        Long userId = 7L;

        when(authApiService.findUserByEmail("annotator@example.com"))
                .thenReturn(new UserInfo(userId, "annotator@example.com", "Ann", "Otator"));
        when(projectApiService.findActiveProjectsByUserId(userId)).thenReturn(List.of(
                project(100L, 11L, "2026-05-01T10:15:30Z"),
                project(101L, 11L, "2026-05-03T10:15:30Z"),
                project(102L, 12L, "2026-05-02T10:15:30Z"),
                project(103L, 12L, "2026-05-05T10:15:30Z"),
                project(104L, 12L, "2026-05-04T10:15:30Z")));
        when(projectApiService.getProjectCompletionPercentage(100L)).thenReturn(60);
        when(projectApiService.getProjectCompletionPercentage(101L)).thenReturn(90);
        when(projectApiService.getProjectCompletionPercentage(102L)).thenReturn(30);
        when(projectApiService.getProjectCompletionPercentage(103L)).thenReturn(10);
        when(projectApiService.getProjectCompletionPercentage(104L)).thenReturn(45);
        when(projectApiService.countPendingAnnotations(100L, userId)).thenReturn(1L);
        when(projectApiService.countPendingAnnotations(101L, userId)).thenReturn(0L);
        when(projectApiService.countPendingAnnotations(102L, userId)).thenReturn(2L);

        DashboardProjectsDto projects = dashboardService.getProjects("annotator@example.com");

        assertThat(projects.recentProjects()).extracting(project -> project.id())
                .containsExactly(103L, 104L, 101L, 102L);
        assertThat(projects.advancedProjects()).extracting(project -> project.id())
                .containsExactly(101L, 100L, 104L, 102L);
        assertThat(projects.advancedProjects().get(0).pendingAnnotations()).isZero();
        assertThat(projects.advancedProjects().get(1).pendingAnnotations()).isEqualTo(1L);
    }

    private UserProjectInfo project(Long projectId, Long researchGroupId, String lastActivityAt) {
        return new UserProjectInfo(
                projectId,
                "Project " + projectId,
                "Description for project " + projectId,
                "PARTICIPANT",
                researchGroupId,
                "Group " + researchGroupId,
                Instant.parse(lastActivityAt));
    }
}
