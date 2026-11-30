package com.atelier.gestion.auditoria.repository;

import com.atelier.gestion.auditoria.entity.Auditoria;
import java.time.OffsetDateTime;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {
  @Query(value = """
      select a from Auditoria a
      left join fetch a.usuario u
      where (:accion is null or a.accion = :accion)
        and (:recurso is null or a.tablaAfectada = :recurso)
        and (:desde is null or a.creadoEn >= :desde)
        and (:hastaExclusivo is null or a.creadoEn < :hastaExclusivo)
        and (:q is null or lower(concat(
          coalesce(u.nombres, ''), ' ', coalesce(u.apellidos, ''), ' ',
          coalesce(u.correo, ''), ' ', a.tablaAfectada, ' ', coalesce(a.idRegistro, '')
        )) like concat('%', lower(:q), '%'))
      """, countQuery = """
      select count(a) from Auditoria a
      left join a.usuario u
      where (:accion is null or a.accion = :accion)
        and (:recurso is null or a.tablaAfectada = :recurso)
        and (:desde is null or a.creadoEn >= :desde)
        and (:hastaExclusivo is null or a.creadoEn < :hastaExclusivo)
        and (:q is null or lower(concat(
          coalesce(u.nombres, ''), ' ', coalesce(u.apellidos, ''), ' ',
          coalesce(u.correo, ''), ' ', a.tablaAfectada, ' ', coalesce(a.idRegistro, '')
        )) like concat('%', lower(:q), '%'))
      """)
  Page<Auditoria> buscar(
      @Param("q") String q,
      @Param("accion") String accion,
      @Param("recurso") String recurso,
      @Param("desde") OffsetDateTime desde,
      @Param("hastaExclusivo") OffsetDateTime hastaExclusivo,
      Pageable pageable);
}

