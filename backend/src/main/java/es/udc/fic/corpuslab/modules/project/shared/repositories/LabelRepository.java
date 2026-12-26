package es.udc.fic.corpuslab.modules.project.shared.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import es.udc.fic.corpuslab.modules.project.shared.entities.Label;

public interface LabelRepository extends JpaRepository<Label, Long> {
    List<Label> findByProjectId(Long projectId);
    void deleteByProjectId(Long projectId);

    @Modifying
    @Query("""
            delete from Label l
            where l.project.researchGroup.id = :researchGroupId
            """)
    int deleteByProjectResearchGroupId(@Param("researchGroupId") Long researchGroupId);
}
