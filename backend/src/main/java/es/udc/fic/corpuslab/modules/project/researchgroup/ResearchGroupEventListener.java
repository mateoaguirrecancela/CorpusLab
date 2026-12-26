package es.udc.fic.corpuslab.modules.project.researchgroup;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import es.udc.fic.corpuslab.modules.project.participant.ProjectParticipantService;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.GuidelineRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.LabelRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;
import es.udc.fic.corpuslab.modules.researchgroup.api.events.ResearchGroupDeletionStarted;
import es.udc.fic.corpuslab.modules.researchgroup.api.events.ResearchGroupMemberRemoved;

/**
 * Keeps projects consistent with changes in their research group.
 * The listeners are synchronous and require the transaction of the publisher,
 * so that both modules commit or roll back together.
 */
@Component
@Transactional(propagation = Propagation.MANDATORY)
public class ResearchGroupEventListener {

    private final ProjectRepository projectRepository;
    private final ProjectParticipantRepository projectParticipantRepository;
    private final DatasetItemRepository datasetItemRepository;
    private final AnnotationRepository annotationRepository;
    private final LabelRepository labelRepository;
    private final GuidelineRepository guidelineRepository;
    private final ProjectParticipantService projectParticipantService;

    public ResearchGroupEventListener(
            ProjectRepository projectRepository,
            ProjectParticipantRepository projectParticipantRepository,
            DatasetItemRepository datasetItemRepository,
            AnnotationRepository annotationRepository,
            LabelRepository labelRepository,
            GuidelineRepository guidelineRepository,
            ProjectParticipantService projectParticipantService) {
        this.projectRepository = projectRepository;
        this.projectParticipantRepository = projectParticipantRepository;
        this.datasetItemRepository = datasetItemRepository;
        this.annotationRepository = annotationRepository;
        this.labelRepository = labelRepository;
        this.guidelineRepository = guidelineRepository;
        this.projectParticipantService = projectParticipantService;
    }

    @EventListener
    public void deleteProjects(ResearchGroupDeletionStarted event) {
        Long researchGroupId = event.researchGroupId();
        annotationRepository.deleteByResearchGroupId(researchGroupId);
        datasetItemRepository.deleteByProjectResearchGroupId(researchGroupId);
        projectParticipantRepository.deleteByProjectResearchGroupId(researchGroupId);
        labelRepository.deleteByProjectResearchGroupId(researchGroupId);
        guidelineRepository.deleteByProjectResearchGroupId(researchGroupId);
        projectRepository.deleteByResearchGroupId(researchGroupId);
    }

    @EventListener
    public void removeParticipant(ResearchGroupMemberRemoved event) {
        projectParticipantService.removeParticipantFromAllGroupProjects(event.researchGroupId(), event.userId());
    }
}
