package es.udc.fic.corpuslab.modules.project.researchgroup;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;
import es.udc.fic.corpuslab.modules.researchgroup.api.ResearchGroupProjectCounter;

@Service
public class ResearchGroupProjectCounterImpl implements ResearchGroupProjectCounter {

    private final ProjectRepository projectRepository;

    public ResearchGroupProjectCounterImpl(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public long countActiveProjects(Long researchGroupId) {
        return projectRepository.countByResearchGroupIdAndArchivedFalse(researchGroupId);
    }
}
