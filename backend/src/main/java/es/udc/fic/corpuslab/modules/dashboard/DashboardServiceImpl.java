package es.udc.fic.corpuslab.modules.dashboard;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.udc.fic.corpuslab.modules.auth.api.AuthApiService;
import es.udc.fic.corpuslab.modules.auth.api.dtos.UserInfo;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardAnnotationTrendDatumDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardAnnotationTrendSeriesDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardAnnotationTrendsDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardMetricsDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardProjectDto;
import es.udc.fic.corpuslab.modules.dashboard.dtos.DashboardProjectsDto;
import es.udc.fic.corpuslab.modules.project.api.ProjectApiService;
import es.udc.fic.corpuslab.modules.project.api.dtos.DailyAnnotationCountInfo;
import es.udc.fic.corpuslab.modules.project.api.dtos.UserProjectInfo;

@Service
public class DashboardServiceImpl implements DashboardService {

    private static final int DASHBOARD_PROJECT_LIMIT = 2;
    private static final int TREND_DAYS = 7;
    private static final String[] TREND_SERIES_COLORS = {
            "#312e81",
            "#047857",
            "#d97706",
            "#be123c",
            "#0f766e",
            "#7c3aed",
            "#0369a1"
    };

    private final AuthApiService authApiService;
    private final ProjectApiService projectApiService;

    public DashboardServiceImpl(
            AuthApiService authApiService,
            ProjectApiService projectApiService) {
        this.authApiService = authApiService;
        this.projectApiService = projectApiService;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardMetricsDto getMetrics(String authenticatedEmail) {
        UserInfo userInfo = authApiService.findUserByEmail(authenticatedEmail);
        Long userId = userInfo.userId();

        List<UserProjectInfo> activeProjects = projectApiService.findActiveProjectsByUserId(userId);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Instant todayStart = today.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant tomorrowStart = today.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant yesterdayStart = today.minusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();

        long pendingAnnotations = 0L;
        long pendingProjects = 0L;
        for (UserProjectInfo project : activeProjects) {
            long projectPendingAnnotations = projectApiService.countPendingAnnotations(
                    project.projectId(),
                    userId);
            pendingAnnotations += projectPendingAnnotations;
            if (projectPendingAnnotations > 0) {
                pendingProjects++;
            }
        }

        long annotationsToday = projectApiService.countAnnotationsUpdatedBetween(
                userId,
                todayStart,
                tomorrowStart);
        long annotationsYesterday = projectApiService.countAnnotationsUpdatedBetween(
                userId,
                yesterdayStart,
                todayStart);
        long activeResearchGroups = activeProjects.stream()
                .map(UserProjectInfo::researchGroupId)
                .distinct()
                .count();
        long openAlerts = projectApiService.countActiveWarnings(userId);
        long alertsSinceYesterday = projectApiService.countActiveWarningsMarkedSince(
                userId,
                yesterdayStart);

        return new DashboardMetricsDto(
                activeProjects.size(),
                activeResearchGroups,
                annotationsToday,
                annotationsYesterday,
                pendingAnnotations,
                pendingProjects,
                openAlerts,
                alertsSinceYesterday);
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardAnnotationTrendsDto getAnnotationTrends(String authenticatedEmail) {
        UserInfo userInfo = authApiService.findUserByEmail(authenticatedEmail);

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate firstDay = today.minusDays(TREND_DAYS - 1L);
        Instant startInclusive = firstDay.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant endExclusive = today.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();

        List<DailyAnnotationCountInfo> dailyCounts = projectApiService.findDailyAnnotationCounts(
                userInfo.userId(),
                startInclusive,
                endExclusive);

        Map<String, DashboardAnnotationTrendSeriesDto> seriesByDataKey = new LinkedHashMap<>();
        Map<LocalDate, Map<String, Long>> valuesByDate = initializeTrendValues(firstDay);

        for (DailyAnnotationCountInfo row : dailyCounts) {
            if (row.date() == null || row.researchGroupId() == null) {
                continue;
            }

            String dataKey = toResearchGroupDataKey(row.researchGroupId());
            seriesByDataKey.computeIfAbsent(dataKey, key -> new DashboardAnnotationTrendSeriesDto(
                    key,
                    row.researchGroupName(),
                    TREND_SERIES_COLORS[seriesByDataKey.size() % TREND_SERIES_COLORS.length]));

            Map<String, Long> dayValues = valuesByDate.get(row.date());
            if (dayValues != null) {
                dayValues.put(dataKey, row.annotationCount() == null ? 0L : row.annotationCount());
            }
        }

        if (seriesByDataKey.isEmpty()) {
            return new DashboardAnnotationTrendsDto(List.of(), List.of());
        }

        List<DashboardAnnotationTrendDatumDto> data = valuesByDate.entrySet().stream()
                .map(entry -> new DashboardAnnotationTrendDatumDto(entry.getKey(), entry.getValue()))
                .toList();

        return new DashboardAnnotationTrendsDto(
                List.copyOf(seriesByDataKey.values()),
                data);
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardProjectsDto getProjects(String authenticatedEmail) {
        UserInfo userInfo = authApiService.findUserByEmail(authenticatedEmail);
        Long userId = userInfo.userId();

        List<DashboardProjectDto> projects = projectApiService.findActiveProjectsByUserId(userId).stream()
                .map(project -> toDashboardProjectDto(project, userId))
                .toList();

        List<DashboardProjectDto> recentProjects = projects.stream()
                .sorted(Comparator.comparing(DashboardProjectDto::updatedAt).reversed())
                .limit(DASHBOARD_PROJECT_LIMIT)
                .toList();
        List<DashboardProjectDto> advancedProjects = projects.stream()
                .sorted(Comparator.comparingInt(DashboardProjectDto::completionPercentage)
                        .reversed()
                        .thenComparing(Comparator.comparing(DashboardProjectDto::updatedAt).reversed()))
                .limit(DASHBOARD_PROJECT_LIMIT)
                .toList();

        return new DashboardProjectsDto(recentProjects, advancedProjects);
    }

    private Map<LocalDate, Map<String, Long>> initializeTrendValues(LocalDate firstDay) {
        Map<LocalDate, Map<String, Long>> valuesByDate = new LinkedHashMap<>();
        for (int dayOffset = 0; dayOffset < TREND_DAYS; dayOffset++) {
            valuesByDate.put(firstDay.plusDays(dayOffset), new LinkedHashMap<>());
        }
        return valuesByDate;
    }

    private DashboardProjectDto toDashboardProjectDto(UserProjectInfo project, Long userId) {
        return new DashboardProjectDto(
                project.projectId(),
                project.name(),
                project.description(),
                projectApiService.getProjectCompletionPercentage(project.projectId()),
                projectApiService.countPendingAnnotations(project.projectId(), userId),
                project.participantRole(),
                project.researchGroupName(),
                project.lastActivityAt());
    }

    private String toResearchGroupDataKey(Long researchGroupId) {
        return "researchGroup" + researchGroupId;
    }
}
