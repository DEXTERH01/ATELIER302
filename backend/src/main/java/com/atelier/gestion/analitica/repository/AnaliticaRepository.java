package com.atelier.gestion.analitica.repository;

import static com.atelier.gestion.analitica.repository.AnaliticaDatos.*;

import java.sql.Date;
import java.time.LocalDate;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AnaliticaRepository {
  private final JdbcTemplate jdbc;

  public AnaliticaRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

  public List<MuestraRiesgo> listarMuestras(String origen) {
    return jdbc.query("""
        select area_terreno,duracion_planificada_dias,porcentaje_tareas_vencidas,
               tareas_bloqueadas,observaciones_abiertas,rondas_cambio,tuvo_retraso
        from historial_ml_proyectos
        where origen=?
        order by id_historial
        """, (rs, fila) -> new MuestraRiesgo(rs.getDouble("area_terreno"),
        rs.getInt("duracion_planificada_dias"), rs.getDouble("porcentaje_tareas_vencidas"),
        rs.getInt("tareas_bloqueadas"), rs.getInt("observaciones_abiertas"),
        rs.getInt("rondas_cambio"), rs.getBoolean("tuvo_retraso")), origen);
  }

  public List<MetricaMensual> listarMetricas(String origen) {
    return jdbc.query("""
        select periodo,solicitudes,ingresos_validados
        from metricas_mensuales_analitica
        where origen=?
        order by periodo
        """, (rs, fila) -> new MetricaMensual(rs.getDate("periodo").toLocalDate(),
        rs.getInt("solicitudes"), rs.getBigDecimal("ingresos_validados")), origen);
  }

  public List<ProyectoAnalizable> listarProyectosAnalizables(LocalDate hoy) {
    return jdbc.query("""
        select p.id_proyecto,p.codigo,p.nombre,coalesce(p.area_terreno,100) as area_terreno,
          greatest(1,coalesce(p.fecha_fin_estimada,p.fecha_solicitud+90)
            - coalesce(p.fecha_inicio,p.fecha_solicitud)) as duracion_planificada_dias,
          (select count(*) from tareas t join asignaciones a on a.id_asignacion=t.id_asignacion
            where a.id_proyecto=p.id_proyecto) as total_tareas,
          (select count(*) from tareas t join asignaciones a on a.id_asignacion=t.id_asignacion
            where a.id_proyecto=p.id_proyecto and t.fecha_limite < ?
              and t.estado not in ('COMPLETADA','CANCELADA')) as tareas_vencidas,
          (select count(*) from tareas t join asignaciones a on a.id_asignacion=t.id_asignacion
            where a.id_proyecto=p.id_proyecto and t.estado='BLOQUEADA') as tareas_bloqueadas,
          ((select count(*) from observaciones_cliente oc join propuestas pr on pr.id_propuesta=oc.id_propuesta
              where pr.id_proyecto=p.id_proyecto and oc.estado='PENDIENTE')
           +(select count(*) from observaciones_entidad oe join tramites_publicos tr on tr.id_tramite=oe.id_tramite
              where tr.id_proyecto=p.id_proyecto and oe.estado='PENDIENTE')) as observaciones_abiertas,
          coalesce((select max(oc.numero_ronda) from observaciones_cliente oc
            join propuestas pr on pr.id_propuesta=oc.id_propuesta
            where pr.id_proyecto=p.id_proyecto),0) as rondas_cambio
        from proyectos p
        where p.estado not in ('CERRADO','CANCELADO','NO_VIABLE')
        order by p.fecha_fin_estimada nulls last,p.fecha_solicitud
        """, (rs, fila) -> new ProyectoAnalizable(
        rs.getObject("id_proyecto", java.util.UUID.class), rs.getString("codigo"),
        rs.getString("nombre"), rs.getDouble("area_terreno"),
        rs.getInt("duracion_planificada_dias"), rs.getLong("total_tareas"),
        rs.getLong("tareas_vencidas"), rs.getInt("tareas_bloqueadas"),
        rs.getInt("observaciones_abiertas"), rs.getInt("rondas_cambio")), Date.valueOf(hoy));
  }
}
