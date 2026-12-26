package es.udc.fic.corpuslab.modules.project.researchgroup;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;

import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;

class ResearchGroupProjectCounterImplTest {

    @Test
    void countActiveProjectsShouldExcludeArchivedProjects() {
        ProjectRepository projectRepository = mock(ProjectRepository.class);
        when(projectRepository.countByResearchGroupIdAndArchivedFalse(7L)).thenReturn(4L);

        assertThat(new ResearchGroupProjectCounterImpl(projectRepository).countActiveProjects(7L)).isEqualTo(4L);
    }
}
