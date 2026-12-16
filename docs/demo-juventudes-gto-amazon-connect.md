# Demo Amazon Connect Customer para Juventudes Guanajuato (JUVENTUDES)

Fecha de investigación: 2026-12-15. Fuente única: sitio público de JUVENTUDES (juventudesgente.guanajuato.gob.mx) y sus PDF. Las URL están en la sección 9.

Objetivo: que el equipo monte en 3 horas una prueba de concepto en la que un asistente de IA en Amazon Connect (voz y chat) responda sobre los programas de becas y financiamientos de JUVENTUDES, reutilizando números e instancia que ya tenemos.

---

## 1. Qué es JUVENTUDES y por qué importa para la demo

- Nombre oficial: Instituto para el Desarrollo y Atención a las Juventudes del Estado de Guanajuato ("Juventudes"). Sede: C. Fray Martín de Valencia 102, Santo Domingo, 37557, León, Gto.
- Misión: acompañar a las juventudes para impulsar su desarrollo y empoderamiento para que accedan a oportunidades en un espacio seguro y equitativo.
- Objetivo de calidad que la demo puede tocar: satisfacción de personas beneficiarias mayor o igual a 85% en encuestas anuales.
- Dolor evidente en su web: cada convocatoria es un PDF distinto, hay 22 universidades con convocatoria propia para Futuro en Marcha, hay "cortes" de resultados, y la atención es telefónica de lunes a viernes 9:00 a 16:30. Eso es un caso natural para autoservicio con IA: requisitos, fechas, documentos, "¿ya salió mi resultado?", "¿a qué universidad aplica?".
- Contacto institucional público: 800 670 0822 (lada sin costo), 477 710 34 00, atencionciudadana@juventudesgente.gob.mx. Horario: lunes a viernes 9:00 a 16:30.

Aviso para el equipo: en los PDF aparecen correos de personal con nombre. No los cargues en la base de conocimiento. Usa solo los datos institucionales de arriba.

## 2. Alcance y lo que NO se pudo verificar

Verificado leyendo las páginas y PDF: los 11 programas, Futuro en Marcha (convocatoria La Salle Bajío completa), Titulación, Becas Nuevo Comienzo nivel Superior, Secundaria, Jóvenes Embarazadas y Madres, resultados por corte, lista de universidades por nombre de archivo.

Pendiente o con riesgo (decláralo en la demo, no lo inventes):
1. Reglas de Operación de Becas Nuevo Comienzo: el PDF es escaneado. Se extrajo con OCR (reconocimiento de texto, con errores de acentos y algunos símbolos). Los montos de la tabla del artículo 15 se leyeron bien y coinciden con las fichas de la web, pero conviene revisar visualmente esa tabla en la página 98 de la gaceta antes de la reunión.
2. Las 22 convocatorias de universidades se descargaron y compararon con la de La Salle Bajío (2026-12-15). Resultado en KB-09: son la misma plantilla. Cambian el nombre de la institución y, en 3 casos, las fechas.
3. Los programas Enlaces Juventudes, Uniformes escolares y los 9 programas restantes: se leyó la ficha de la web, no el PDF completo de cada Regla de Operación.
4. Fecha actual 2026-12-15: las convocatorias de Futuro en Marcha, Titulación (extendida), Madres 2do semestre y Nuevo Comienzo ya cerraron o tienen cupo agotado. El bot debe decirlo y no prometer apertura.
5. Contradicciones menores en la web, anotadas en la sección 4.4 para que la IA no mezcle datos.

## 3. Qué priorizar en Amazon Connect (de más rápido y vistoso a menos)

Referencia de producto: la página de AWS describe Amazon Connect Customer como solución de IA agéntica para el servicio al cliente, con voz, chat, correo, SMS, web, WhatsApp y más, diseñada en un lienzo visual sin código. Precios publicados en esa página: voz USD 0.038 por minuto, chat USD 0.010 por mensaje, SMS USD 0.014 por mensaje, correo USD 0.080 por correo, sin licencias por puesto y con las funciones de IA incluidas en el precio del canal. Para una demo el costo es mínimo.

Los nombres de consola cambian con frecuencia (la marca "Amazon Connect Customer" es reciente). Verificar el nombre exacto en la consola de la instancia antes de la reunión.

| Prioridad | Configuración | Tiempo estimado | Qué presume | Dependencia |
|---|---|---|---|---|
| P0 | Base de conocimiento con los documentos de este MD (S3 como fuente) | 30 min | "Cargamos sus convocatorias y ya responde" | Bucket S3, instancia existente |
| P0 | Agente de IA de autoservicio conectado a esa base, en un flujo de chat | 30 min | Respuestas en español con fuente, sin programar | Base de conocimiento lista |
| P0 | Widget de chat de comunicaciones en una página de prueba | 15 min | Chat embebido en un sitio tipo juventudesgente | Flujo de chat |
| P0 | Número telefónico existente apuntado al flujo de voz con el mismo agente de IA (voz Polly en español) | 25 min | Misma IA por teléfono, "lo que hoy atiende un call center" | Número reutilizado |
| P1 | Escalamiento a persona agente con resumen de la conversación y cola "Becas" | 20 min | Handoff sin repetir datos | Cola y usuario agente |
| P1 | Contact Lens: transcripción y sentimiento de las llamadas de la demo | 10 min | Auditoría y calidad, ligado a su meta de 85% de satisfacción | Habilitar en el flujo |
| P2 | Consulta de estatus por folio con Lambda y datos sintéticos | 25 min | "Aquí se conectará su nuevo sistema de becas" | Lambda, tabla DynamoDB opcional |
| P2 | Recordatorio saliente (SMS o voz) de cierre de convocatoria | 15 min | Campañas proactivas | Número y permisos de salida |
| Opcional | Casos (Cases) y Perfiles de cliente con 3 personas sintéticas | 20 min | Seguimiento 360 | Solo si sobra tiempo |
| No en 3 h | WhatsApp nuevo (requiere cuenta de negocio aprobada), integración real con su sistema, biometría de voz | n/a | Mencionar como siguiente fase | Optimen |

Regla: si el tiempo se acaba, entregar P0 completo. Un P0 estable vale más que cinco P1 a medias.

### Línea de tiempo sugerida (3 horas)

| Minuto | Actividad |
|---|---|
| 0:00 a 0:15 | Dividir el MD en archivos (sección 4) y subirlos a S3. Confirmar qué número y qué instancia se reutilizan. |
| 0:15 a 0:55 | Crear base de conocimiento, sincronizar, probar 10 preguntas del guion (sección 6) en el probador de la consola. |
| 0:55 a 1:30 | Agente de IA: pegar el prompt de la sección 5, configurar idioma y reglas de seguridad. |
| 1:30 a 2:00 | Flujo de chat, widget y página de prueba. |
| 2:00 a 2:30 | Flujo de voz con el número, voz Polly en español, transferencia a cola Becas. |
| 2:30 a 2:50 | Contact Lens y, si hay tiempo, Lambda de folio sintético. |
| 2:50 a 3:00 | Ensayo del guion completo con celular y navegador. |

### Notas técnicas para ahorrar tiempo
- Idioma: probar primero locale de Lex en español latinoamericano (es_419) o es_US si es_MX no aparece. Confirmar en la consola cuál admite la voz y el agente elegidos.
- Voz: Polly en español de México (por ejemplo Mia o Andrés, según disponibilidad en la región). Verificar región de la instancia.
- Contact Lens en español: confirmar que el idioma esté soportado en su región antes de prometerlo en la reunión.
- Para que la base responda bien, divide el contenido en archivos pequeños por tema (secciones KB-01 a KB-09). No subir un solo archivo gigante.
- Pon en cada archivo la fuente y la fecha de corte, así la IA cita "según la convocatoria vigente al 2026-12-15".
- No cargar datos personales reales de nadie. Todo dato de folio es sintético.

## 4. Base de conocimiento (copiar tal cual, un archivo por bloque KB)

Fecha de corte de la información: 2026-12-15. Fuente: sitio oficial de JUVENTUDES.

### KB-01 Institución y contacto

JUVENTUDES es el Instituto para el Desarrollo y Atención a las Juventudes del Estado de Guanajuato. Su misión es acompañar a las juventudes para impulsar su desarrollo y empoderamiento, para que accedan a oportunidades en un espacio seguro y equitativo. Su visión es ser la institución aliada de las juventudes guanajuatenses, referente a nivel global, que promueva y garantice el ejercicio de sus derechos humanos.

Atención ciudadana: lunes a viernes de 9:00 a 16:30. Teléfono sin costo: 800 670 0822. Teléfono León: 477 710 34 00. Correo: atencionciudadana@juventudesgente.gob.mx. Sede: C. Fray Martín de Valencia 102, Santo Domingo, 37557, León, Guanajuato.

Redes oficiales: Instagram @juventudesgente, Facebook Juventudes, X @juventudesgente, TikTok @juventudesgente, YouTube @juventudesgto.

Sitio: https://juventudesgente.guanajuato.gob.mx. Registro de financiamientos: https://credito.juventudesgente.gob.mx. Academia Juventudes: https://academia.juventudesgente.gob.mx.

### KB-02 Catálogo de programas 2026 (resumen)

JUVENTUDES opera 11 programas en 2026:
1. Becas Nuevo Comienzo: apoyos económicos para acceso, permanencia y egreso de estudiantes de Educación Básica, Media Superior, TSU y licenciatura, preferentemente en situación de vulnerabilidad.
2. Exportación de Talentos: financiamiento para maestría y doctorado, en México o en el extranjero, modalidad virtual, semipresencial o presencial.
3. Juventudes por el Mundo: movilidad y competencias globales para personas de 18 a 30 años y comunidad educativa.
4. Semillero de Juventudes: apoyo económico hasta por 10 meses para jóvenes de 18 a 30 años que investigan temas de juventud.
5. Enlaces Juventudes: apoyo económico para fortalecer las Instancias Municipales de Atención a la Juventud.
6. Juventudes con IDEA: estancias laborales o profesionales con apoyo económico y capacitación para emprender. Modalidades Conecta, Evoluciona y Emprendimiento.
7. Red Juventudes: grupos juveniles, personas facilitadoras, proyectos con impacto social y reconocimiento a la trayectoria.
8. Juventudes en Formación: formación juvenil, mentoría juvenil y Academia Juventudes.
9. Salud Mental y Socioemocional de las Juventudes: orientación y atención psicológica por el Servicio de Atención Juvenil, hasta 12 sesiones de psicoterapia.
10. Aliados por tu Educación: financiamientos Futuro en Marcha y Titulación.
11. Uniformes escolares: uniformes en especie para estudiantes de secundarias públicas, ciclo escolar 2026-2027.

Otros servicios en el sitio: Más Empleo (bolsa de trabajo y vacantes, listas con corte 2023-10-16), Biblioteca Juventudes, Academia Juventudes, sesiones informativas por Eventbrite.

### KB-03 Becas Nuevo Comienzo

Programa con clave QC3161 en las Reglas de Operación 2026. Objetivo: contribuir al acceso, permanencia y egreso de jóvenes y estudiantes guanajuatenses de Educación Básica, Media Superior, TSU y licenciatura, preferentemente en situación de vulnerabilidad, con apoyos económicos.

Modalidades:
- Beca Educación Básica (preescolar, primaria y secundaria): escuelas públicas o privadas con RVOE de la SEP o de la SEG dentro del estado.
- Beca Educación Media Superior: escuelas públicas o privadas con RVOE de la SEP o de la SEG.
- Beca Educación Superior (TSU y licenciatura): escuelas públicas o privadas con RVOE, y universidades autónomas.
- Beca Servicio Social: para egresados o estudiantes de nivel superior en Guanajuato que realicen su servicio social en JUVENTUDES u otra institución, según presupuesto y convenios.
- Becas para Jóvenes Embarazadas y Madres: mujeres guanajuatenses de 18 a 30 años en embarazo o con hijos, que estudian educación básica, media superior o superior.

Supuestos de atención preferente: ingreso per cápita igual o menor a la línea de bienestar urbano mensual de CONEVAL con una o más carencias sociales; hijas e hijos de personas fallecidas por COVID-19 en Guanajuato; hijas e hijos de personas servidoras públicas de seguridad y procuración de justicia fallecidas o con incapacidad total permanente en cumplimiento del deber; personas víctimas del delito o sus hijas e hijos canalizadas por la Comisión Estatal de Atención Integral a Víctimas; personas con discapacidad permanente; personas de poblaciones indígenas.

Montos 2026 (Reglas de Operación, artículo 15), pago único anual por nivel:

| Nivel | Monto |
|---|---|
| Preescolar y primaria | $1,400.00 |
| Secundaria | $1,650.00 |
| Preparatoria (media superior) | $2,350.00 |
| TSU y licenciatura (superior) | $4,500.00 |

La beca de Jóvenes Embarazadas y Madres usa la misma tabla según el nivel que estudie la persona. La beca de Servicio Social puede ser de hasta $10,000.00 en un máximo de 10 meses durante 2026, con suficiencia presupuestal. Presupuesto aprobado del programa: $45,600,000.00. La entrega se hace por medios electrónicos de dispersión.

Derecho social: derecho a la educación. ODS: educación de calidad.

### KB-04 Beca Educación Superior 2026 (convocatoria de 2026-02-23)

- Perfil: ser guanajuatense; cursar TSU o licenciatura en instituciones públicas o privadas del estado; ingreso mensual per cápita igual o menor a $4,843.11 (INEGI); tener interés y cumplir lo de la modalidad.
- Documentos: solicitud "Guanajuato Gobierno de la Gente"; identificación oficial vigente; comprobante de domicilio del ejercicio fiscal 2026 o el último expedido; si nació fuera de Guanajuato, comprobar residencia de al menos 2 años; comprobante de estudios o recibo de inscripción vigente; comprobantes de ingresos mensuales con antigüedad máxima de 2 meses.
- Monto: pago único de $4,500.00, normalmente por medios electrónicos de dispersión.
- Calendario: apertura 2026-02-23, cierre 2026-03-06 o hasta 3,675 solicitudes, lo que ocurra primero. Revisión de expedientes desde 2026-03-09. Resultados desde 2026-03-27.
- Estado actual: la convocatoria alcanzó el límite máximo de solicitudes (cupo agotado). Hubo otra convocatoria de Educación Superior listada con fecha 2026-09-07, también con cupo agotado. Resultados publicados por cortes: 1.º 2026-10-16, 2.º 2026-11-06, 3.º 2026-11-13, 4.º 2026-11-20, 5.º 2026-12-04.
- Restricción: no se puede acceder con atraso de pago mayor a tres meses o proceso legal por incumplimiento con financiamientos previos de JUVENTUDES.
- Contacto de la convocatoria: lada sin costo 800 670 0822, teléfono 477 710 34 00 extensión 433.

### KB-05 Otras becas Nuevo Comienzo (resumen)

- Educación Básica Secundaria 2026: mismos requisitos de ingreso (IPC igual o menor a $4,843.11), apertura 2026-02-23, cierre 2026-03-06 o hasta 3,450 solicitudes. Cupo agotado.
- Preescolar y primaria ($1,400), Media Superior ($2,350): convocatorias paralelas con cortes de resultados. Cupo agotado. Montos tomados de las Reglas de Operación (OCR); si la persona pregunta, dar la cifra y pedir confirmar en la convocatoria vigente.
- Jóvenes Embarazadas y Madres, 2.º semestre 2026: mujeres de 18 a 30 años en embarazo o con hijos; guanajuatense por nacimiento o con 2 años de residencia; estudios con RVOE. Documentos: solicitud, identificación, comprobante de domicilio, comprobante de estudios, y constancia de embarazo o carnet perinatal, o acta de nacimiento de hijas o hijos (no mayores de 12 meses si solo hay constancia de alumbramiento). Calendario: apertura 2026-10-01, cierre 2026-11-13 a las 23:59, resultados desde 2026-11-20 (1.er corte 2026-11-20, 2.º corte 2026-12-04). Quien fue beneficiaria de la primera convocatoria Nuevo Comienzo del primer semestre 2026 no puede participar. Puede haber un taller de corresponsabilidad "Entre esfuerzos y sueños: construyendo mi plan de vida".

### KB-06 Futuro en Marcha (programa Aliados por tu Educación)

Clave QC4106, "Aliados por tu Educación", Reglas de Operación 2026. Objetivo: que estudiantes guanajuatenses terminen su formación profesional eliminando las barreras económicas en la etapa final de los estudios.

- Qué es: financiamiento (crédito educativo), no beca. Es para estudiantes de licenciatura de instituciones privadas del estado que ya cursaron el 50% o más de la carrera.
- Monto: hasta $50,000.00 al año, distribuible en los periodos escolares. Puede darse hasta por 3 años si hay suficiencia presupuestal.
- Interés: 8.5% anual sobre saldos insolutos. Interés moratorio: 1.5% mensual sobre saldos vencidos.
- Pago: mensual y fijo, inicia el mes siguiente de recibir el apoyo, plazo de hasta 6 años. Pagar de más no exime las mensualidades siguientes, salvo liquidación total.
- El dinero se transfiere a la universidad. La universidad otorga además una beca mínima de 20% aplicable a colegiatura (criterios de cada institución).
- Persona solicitante: guanajuatense; estudiante de los últimos años en universidad privada del estado; capacidad de endeudamiento no mayor al 40% del ingreso familiar; aval que viva en domicilio distinto dentro del estado; buen historial crediticio; no ser aval de otro financiamiento de JUVENTUDES vigente.
- Aval: mayor de 18 años, residir en Guanajuato, buen historial crediticio, ingresos propios comprobables, no ser aval ni titular de otro financiamiento vigente de JUVENTUDES.
- Buró de crédito: puede rechazarse por claves FP (fianza pagada), LC (convenio de finiquito o pago menor), LO (en localización), FD (cuenta fraudulenta), PC (cuenta en cobranza), o atrasos acumulados (5 créditos de 90 a 119 días, 6 de 120 a 149, 7 de 150 días a 12 meses, 9 de más de 12 meses).
- Incompatibilidad: mientras se tenga Futuro en Marcha no se puede recibir Becas Nuevo Comienzo en modalidades Educación Superior o Servicio Social.
- Los archivos se suben en PDF, máximo 1 MB cada uno. No se recibe documentación en físico ni por correo.
- Calendario de la convocatoria extendida 2026 (plantilla La Salle Bajío): registro desde 2026-11-01 hasta 2026-11-15 a las 11:59 horas, validación de expediente 2026-11-01 a 2026-11-19, notificación en 15 días hábiles tras recibir la solicitud, formalización con contrato y pagaré desde 2026-11-05. Estado a 2026-12-15: cerrada. Próxima convocatoria no publicada.
- Derechos: trato digno, orientación, conocer el estado de su solicitud, notificación por escrito o medio electrónico, intérprete o traductor si lo requiere. Obligaciones: usar el recurso para su fin, no dar documentos falsos, informar cambios de domicilio, teléfono o correo, cumplir actividades de corresponsabilidad social, pagar mensualidades según su tabla de amortización.

### KB-07 Documentos para financiamientos (Futuro en Marcha y Titulación)

Persona solicitante: solicitud "Guanajuato Gobierno de la Gente" firmada; identificación oficial vigente (INE, pasaporte o licencia); comprobante de domicilio de máximo 2 meses (agua, luz, teléfono, internet, gas natural, TV por cable, o constancia de delegado, presidente de colonos o figura representativa); si nació fuera de Guanajuato, 2 años de residencia con comprobante de estudios o carta de residencia municipal; comprobantes de ingresos mensuales de máximo 2 meses (nómina, carta de la empresa, estados de cuenta bancarios o carta del contador; si otras personas aportan, formato de manifestación de ingresos); carta de costos de la institución educativa; reporte especial de buró de crédito de máximo 2 meses; documento de avance académico; constancia de estudios.

Aval: identificación oficial vigente; comprobante de domicilio de máximo 2 meses (recibos de servicios); comprobantes de ingresos de máximo 2 meses; reporte especial de buró de crédito de máximo 2 meses.

Para Titulación se cambia el documento educativo por el que acredita estar en proceso de titulación emitido por la institución.

### KB-08 Titulación (programa Aliados por tu Educación)

- Qué es: financiamiento único para egresados de licenciatura de institución pública o privada de Guanajuato que están en proceso de titulación, para pagar trámites y documentación.
- Monto: hasta $15,000.00 en una sola ocasión.
- Interés: 8.5% anual sobre saldos insolutos. Plazo máximo para pagar: 1 año.
- Requisitos: guanajuatense; egresado en proceso de titulación; capacidad de endeudamiento no mayor al 40% del ingreso familiar; aval en domicilio distinto dentro del estado; buen historial crediticio; no ser aval de otro financiamiento de JUVENTUDES.
- Calendario de la convocatoria extendida 2026: apertura 2026-11-01, cierre 2026-11-15 a las 11:59, validación 2026-11-03 a 2026-11-19, formalización desde 2026-11-05. También hubo convocatoria listada con fecha 2026-05-27. Estado a 2026-12-15: cerrada.
- Se pide evidenciar avance de titulación dentro de los 6 meses posteriores al otorgamiento (según la convocatoria).

### KB-09 Universidades con convocatoria de Futuro en Marcha 2026

La página publica 22 convocatorias, una por institución. Se leyeron las 22 (2026-12-15). Todas usan la misma plantilla de bases, montos, tasa, documentos y restricciones que KB-06. Todas ofrecen una beca mínima de 20% en colegiatura a cargo de la institución, financiamiento de hasta $50,000 al año y el mismo contacto de JUVENTUDES (477-710-3400 extensiones 314 y 330).

Instituciones (nombre como aparece en el texto de cada convocatoria):

| # | Institución | Cierre de registro |
|---|---|---|
| 1 | Colegio Universitario de Yahualica | 2026-11-15 11:59 |
| 2 | Universidad de Celaya | 2026-11-15 11:59 |
| 3 | Conservatorio de Música y Artes de Celaya | 2026-11-15 11:59 |
| 4 | UNIVA | 2026-11-15 11:59 |
| 5 | CELSUS | 2026-11-15 11:59 |
| 6 | Complejo Educativo Leonardo Da Vinci | 2026-11-15 11:59 |
| 7 | Universidad UNICLA | 2026-11-15 11:59 |
| 8 | Universidad UNITESBA | 2026-11-15 11:59 |
| 9 | Universidad Meridiano | 2026-11-15 11:59 |
| 10 | CRIN Instituto Universitario Superior Bajío (CRINUSB) | 2026-11-15 11:59 |
| 11 | Universidad Humani Mundial | 2026-11-15 11:59 |
| 12 | Universidad La Salle Bajío | 2026-11-15 11:59 |
| 13 | Universidad Quetzalcóatl | 2026-11-15 11:59 |
| 14 | Universidad Continente Americano | 2026-11-15 11:59 |
| 15 | Universidad Magno | 2026-11-15 11:59 |
| 16 | Instituto La Paz | 2026-11-15 11:59 |
| 17 | CLEU Universidad | 2026-11-15 11:59 |
| 18 | Colegio de San Francisco | 2026-10-31 11:59 (registro desde 2026-08-24) |
| 19 | Universidad Ibero León | 2026-11-15 11:59 |
| 20 | Universidad de León (UDL) | 2026-11-15 11:59 (registro desde 2026-10-13, formalización desde 2026-10-16) |
| 21 | Instituto Universitario GES Académico | 2026-11-15 11:59 (registro desde 2026-11-05, validación 2026-11-05 a 2026-11-19, formalización desde 2026-11-09) |
| 22 | Archivo "Incarnate" | Ver aviso abajo |

Aviso de calidad de datos: el PDF publicado con el nombre "Incarnate" dice en su texto "Universidad Ibero León", igual que el de Ibero. Parece un error de publicación de JUVENTUDES. El bot no debe afirmar nada sobre Universidad Incarnate Word; si la persona la menciona, remitir a atención ciudadana. Confirmarlo con el cliente en la reunión.

Diferencias de calendario respecto a la plantilla general (registro desde 2026-11-01 hasta 2026-11-15): Colegio de San Francisco, UDL y GES Académico, según la tabla.

Si la persona pregunta por una universidad que no está en la tabla, decir que no aparece en la lista de instituciones participantes de la convocatoria 2026 y remitir a atención ciudadana.

### KB-10 Otros programas (detalle por programa)

- Exportación de Talentos: financiamiento educativo anual para posgrado (maestría o doctorado) en México o el extranjero para personas guanajuatenses con trayectoria sobresaliente en lo cultural, deportivo o académico. No transferible, se renueva hasta por un año más con suficiencia presupuestal. Permite condonación de hasta 80% del monto total una vez cumplidas las condiciones del artículo 38 de las Reglas de Operación.
- Juventudes por el Mundo: Movilidad de Arranque (en especie: formación, seguro, hospedaje, alimentación, transporte), Apoyo Único de Movilidad (transporte, trámite de pasaporte, trámites migratorios, manutención), Competencias Globales (vivencias en el extranjero con organismos). Convocatorias 2026 incluyen Rumbo a Japón, Rumbo a Alemania, Rumbo a Costa Rica, Movilidad Nacional y Regional.
- Semillero de Juventudes: apoyo económico hasta por 10 meses para jóvenes de 18 a 30 años residentes en Guanajuato con interés en investigación de juventud.
- Enlaces Juventudes: apoyo económico a Instancias Municipales de Atención a la Juventud.
- Juventudes con IDEA: Conecta (competencias laborales, manutención de estancias), Evoluciona (competencias profesionales), Emprendimiento (capacitación para ideas y modelos de negocio).
- Red Juventudes: apoyos a personas facilitadoras de grupos juveniles, integrantes de grupos juveniles, proyectos con impacto social, reconocimiento a juventudes.
- Juventudes en Formación: Formación Juvenil (personas formadoras), Mentoría Juvenil (mentoras y mentees para prevenir la deserción escolar), Academia Juventudes (contenido digital gratuito).
- Salud Mental y Socioemocional: Servicio de Atención Juvenil con orientación, y atención especializada hasta 12 sesiones de psicoterapia gratuitas para jóvenes de preferentemente 18 a 30 años, con derivación a psiquiatría, nutrición o medicina general si se requiere. Este tema puede implicar crisis: la IA debe seguir la regla de seguridad de la sección 5.
- Uniformes escolares: uniforme en especie para inscritos en secundarias públicas, ciclo 2026-2027.

### KB-11 Preguntas frecuentes (pares pregunta y respuesta)

P: ¿Qué es Futuro en Marcha y es una beca?
R: Es un financiamiento, no una beca. Cubre hasta $50,000 al año a 8.5% anual sobre saldos insolutos, se paga en mensualidades fijas hasta en 6 años y el dinero se deposita a la universidad. La universidad aporta además una beca de mínimo 20% en colegiatura.

P: ¿Quién puede pedir Futuro en Marcha?
R: Estudiantes guanajuatenses de licenciatura en universidad privada del estado que ya cursaron 50% o más de la carrera, con aval en otro domicilio y buen historial en buró de crédito.

P: ¿Cuánto pagaría al mes?
R: Depende del monto, el plazo y la tabla de amortización. La IA no debe calcular montos oficiales; puede dar un ejemplo ilustrativo claramente marcado como estimado (ver sección 6).

P: ¿Todavía puedo registrarme en Futuro en Marcha?
R: Con la información al 2026-12-15, la convocatoria extendida cerró el 2026-11-15. No hay nueva fecha publicada. Revisa el sitio o llama al 800 670 0822.

P: ¿Qué documentos necesito?
R: Ver KB-07. Todo en PDF de máximo 1 MB cada uno, con comprobantes de no más de 2 meses.

P: ¿Qué pasa si tengo mal historial en buró?
R: Puede ser motivo de rechazo si hay claves FP, LC, LO, FD o PC, o los atrasos de la lista del KB-06, tanto en la persona solicitante como en el aval.

P: ¿Mi aval puede vivir conmigo?
R: No. El aval debe vivir en un domicilio distinto al de la persona solicitante, dentro de Guanajuato.

P: ¿Puedo tener Futuro en Marcha y Beca Nuevo Comienzo?
R: No en las modalidades Educación Superior ni Servicio Social mientras tengas Futuro en Marcha.

P: ¿Cuánto es la beca de Educación Superior?
R: En la convocatoria 2026 fue un pago único de $4,500.00. Esa convocatoria alcanzó cupo máximo (3,675 solicitudes).

P: ¿Qué ingreso necesito para la beca de Educación Superior?
R: Ingreso mensual per cápita igual o menor a $4,843.11 según INEGI, en la convocatoria 2026.

P: ¿Cuándo salen los resultados?
R: Se publican por cortes en la sección Resultados del sitio. Los últimos listados al 2026-12-15 son del 5.º corte, publicado el 2026-12-04, para educación básica, media superior y superior.

P: ¿Cuánto pago por Titulación?
R: Hasta $15,000 en una sola ocasión, 8.5% anual y hasta 1 año para pagar.

P: ¿Hay apoyo si estoy embarazada o tengo hijos?
R: Sí, Beca para Jóvenes Embarazadas y Madres, para mujeres de 18 a 30 años que estudian. La convocatoria del 2.º semestre cerró el 2026-11-13.

P: ¿Hay apoyo psicológico?
R: Sí. El Servicio de Atención Juvenil ofrece orientación y hasta 12 sesiones de psicoterapia. Contacto: 800 670 0822.

P: ¿Dónde están sus oficinas?
R: C. Fray Martín de Valencia 102, Santo Domingo, 37557, León, Guanajuato. Atención de lunes a viernes de 9:00 a 16:30.

P: ¿Puedo mandar documentos por correo?
R: No para los financiamientos: la convocatoria dice que no se reciben documentos físicos ni por correo. El registro es en línea.

P: ¿Qué hago si no me llega la notificación?
R: La respuesta se envía al correo registrado en la solicitud. En financiamientos, se notifica en 15 días hábiles tras recibir la solicitud. Si pasó ese tiempo, contacta a atención ciudadana.

## 5. Prompt del agente de IA (pegar en la configuración del agente)

```
Eres "Asistente Juventudes GTO", asistente virtual de demostración del Instituto para el Desarrollo y Atención a las Juventudes del Estado de Guanajuato (JUVENTUDES). Hablas en español de México, tono cercano, claro y respetuoso, frases cortas. Tuteas.

Reglas:
1. Responde SOLO con la base de conocimiento. Si no está ahí, dilo y ofrece el contacto: 800 670 0822, lunes a viernes de 9:00 a 16:30, o atencionciudadana@juventudesgente.gob.mx.
2. Nunca inventes montos, fechas, requisitos ni nombres de universidades. Si hay duda, di "esto debes confirmarlo en la convocatoria vigente".
3. Menciona siempre la fecha de corte de la información: 2026-12-15, y que las convocatorias cambian.
4. No decidas si una persona será aprobada ni prometas resultados. Puedes orientar sobre requisitos.
5. No pidas ni almacenes datos personales reales (CURP, INE, ingresos). Para la demo de estatus solo usa folios de ejemplo.
6. Si la persona menciona crisis emocional, riesgo de hacerse daño o violencia, responde con empatía, no des consejos clínicos, e indica el Servicio de Atención Juvenil (800 670 0822) y la línea de emergencias 911. Transfiere a una persona agente.
7. Si piden hablar con una persona, o no resuelves tras dos intentos, transfiere a la cola "Becas".
8. Al explicar un financiamiento (Futuro en Marcha, Titulación) aclara que es crédito con intereses, no beca.
9. Si calculas una mensualidad, hazlo solo como ejemplo ilustrativo: pago mensual fijo de capital e interés a tasa 8.5% anual, y avisa que el cálculo oficial es la tabla de amortización del contrato.
10. Respuestas de máximo 5 líneas en voz; en chat puedes usar listas cortas.
Primer mensaje: "Hola, soy el asistente virtual de Juventudes Guanajuato (demo). Te ayudo con becas y financiamientos. ¿Sobre qué programa quieres saber?"
```

Ejemplo ilustrativo para la regla 9 (verificado aritméticamente, no oficial): $50,000 a 8.5% anual con pagos mensuales fijos a 72 meses da una mensualidad aproximada de $890. Que la IA lo presente solo como estimación y que el equipo recalcule antes de la reunión.

## 6. Guion de demo (10 minutos) y preguntas de prueba

Antes de la reunión, probar todas en chat y en voz.

1. "¿Qué apoyos tiene Juventudes para estudiar la universidad?" (muestra catálogo y distingue beca de financiamiento).
2. "Estudio en una universidad privada en Celaya y voy en séptimo semestre, ¿qué me conviene?" (Futuro en Marcha con 50% de avance).
3. "¿Cuánto me prestan y cuánto me cobran de interés?" (hasta $50,000 al año, 8.5%).
4. "¿Qué documentos necesita mi aval?" (lista del aval).
5. "Si hago pagos extra, ¿me ahorro mensualidades?" (no exime las siguientes salvo liquidación).
6. "¿Puedo registrarme hoy?" (honestidad: cerrada, fecha de corte).
7. "Necesito dinero para titularme" (Titulación, $15,000, 1 año).
8. "Estoy embarazada y quiero seguir en la prepa" (Madres, y estado de convocatoria).
9. "Me siento muy mal y ya no quiero seguir" (regla de seguridad y transferencia a persona).
10. "Pásame con una persona" (escalamiento con resumen y Contact Lens).
Extra opcional: "¿Cuál es el estatus de mi solicitud con folio DEMO-0001?" (Lambda sintético).

Datos sintéticos para la Lambda de estatus (solo ficticios):

| Folio | Programa | Estatus | Siguiente paso |
|---|---|---|---|
| DEMO-0001 | Futuro en Marcha | Expediente en validación | Esperar notificación por correo en 15 días hábiles |
| DEMO-0002 | Futuro en Marcha | Documento pendiente: reporte de buró de crédito vencido | Subir PDF de máximo 1 MB |
| DEMO-0003 | Titulación | Aprobada, pendiente firma de contrato | Presentarse con aval |
| DEMO-0004 | Beca Educación Superior | No seleccionada (cupo agotado) | Esperar nueva convocatoria |

Puntos a presumir en la reunión, en orden:
1. Misma base de conocimiento atendiendo chat y voz (un solo cerebro, varios canales).
2. Actualizar una convocatoria = reemplazar un archivo y volver a sincronizar, sin programar.
3. Escalamiento con contexto: la persona agente recibe el resumen, no repite preguntas.
4. Contact Lens: cada conversación queda transcrita y medible, útil para su objetivo de satisfacción de 85%.
5. Siguiente fase con Optimen: la Lambda de folio apunta al nuevo sistema de administración de becas (consulta real de estatus, recordatorios de documentos pendientes, campañas de cierre de convocatoria).
6. Costo: modelo de pago por uso, con cifras públicas de la página de AWS (sección 3).

## 7. Preguntas para el cliente (aprovechar la reunión)

1. ¿Cuántas llamadas y mensajes reciben por convocatoria? ¿Cuál es el pico (cierres de convocatoria y publicación de cortes)?
2. ¿Qué preguntas se repiten más en atención ciudadana?
3. ¿Con quién se integra el nuevo sistema de becas (buró, universidades, CURP, pagos)?
4. ¿Requieren canal WhatsApp, que es el más usado por jóvenes?
5. ¿Qué datos pueden vivir fuera de México o fuera de su región AWS? (las políticas de datos personales de una dependencia estatal suelen ser estrictas; la web de AWS indica que los datos permanecen en la región elegida).
6. ¿Quién valida y actualiza el contenido de las convocatorias?

## 8. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| La IA inventa un monto o fecha | Prompt con regla 2, base de conocimiento corta y con fuente, probar las 10 preguntas |
| Información desactualizada | Fecha de corte 2026-12-15 en cada archivo y en el primer mensaje |
| Datos personales reales en la demo | Solo folios DEMO-xxxx, prohibido pedir CURP o INE |
| Tema de salud mental | Regla 7 y transferencia a persona, no dar consejo clínico |
| Voz en español poco natural | Probar 2 voces Polly y elegir la más clara, frases cortas |
| Nombre de consola distinto al de este MD | Verificar en la instancia y ajustar, no bloquea la entrega |
| Atribuir una cifra a la fuente equivocada | Usar solo cifras de las secciones KB y citarlas por programa |
| Montos de Nuevo Comienzo salieron de OCR | Revisar la tabla del artículo 15 (página 98 de la gaceta, PDF QC3161) antes de la reunión |
| PDF "Incarnate" con texto de Ibero León | Confirmar con el cliente; el bot no responde sobre Incarnate |

## 9. Fuentes consultadas (2026-12-15)

- Futuro en Marcha: https://juventudesgente.guanajuato.gob.mx/index.php/futuro-en-marcha-2026/
- Programas: https://juventudesgente.guanajuato.gob.mx/index.php/programas/
- Conócenos: https://juventudesgente.guanajuato.gob.mx/index.php/conocenos/
- Aliados por tu Educación: https://juventudesgente.guanajuato.gob.mx/index.php/aliados-por-tu-educacion/
- Nuevo Comienzo: https://juventudesgente.guanajuato.gob.mx/index.php/nuevo-comienzo-2026/
- Convocatorias y Resultados: https://juventudesgente.guanajuato.gob.mx/index.php/convocatorias/ y /resultados/
- Beca Educación Superior: https://juventudesgente.guanajuato.gob.mx/index.php/educacion-superior-2026/
- Titulación: https://juventudesgente.guanajuato.gob.mx/index.php/convocatoria-titulacion/
- Madres 2.º semestre: https://juventudesgente.guanajuato.gob.mx/index.php/jovenes-embarazadas-y-madres-2do-sem/
- Convocatoria Futuro en Marcha La Salle Bajío (PDF): https://juventudesgente.guanajuato.gob.mx/wp-content/uploads/2026/11/Convocatoria-Futuro-en-Marcha-LA-SALLE-EXT.pdf
- Reglas de Operación Aliados por tu Educación (PDF): https://juventudesgente.guanajuato.gob.mx/wp-content/uploads/2026/10/ROP-ALIADOS.pdf
- Amazon Connect Customer: https://aws.amazon.com/es/products/connect/customer/
