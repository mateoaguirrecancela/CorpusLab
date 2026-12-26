package es.udc.fic.corpuslab.modules.project.metrics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;

import es.udc.fic.corpuslab.modules.project.iaa.adapter.in.project.ProjectIaaMetricsAdapter;
import es.udc.fic.corpuslab.modules.project.iaa.domain.model.IaaResult;
import es.udc.fic.corpuslab.modules.project.metrics.dtos.ProjectMetricsDto;

class ProjectMetricsCalculatorTest {

    @Test
    void calculateShouldReturnTheIaaResultsOfTheProject() {
        ProjectIaaMetricsAdapter adapter = mock(ProjectIaaMetricsAdapter.class);
        IaaResult metric = mock(IaaResult.class);
        when(adapter.calculate(100L)).thenReturn(List.of(metric));

        ProjectMetricsDto result = new ProjectMetricsCalculator(adapter).calculate(100L);

        assertThat(result.projectId()).isEqualTo(100L);
        assertThat(result.metrics()).containsExactly(metric);
    }
}
