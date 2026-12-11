import { EngineeringBranch } from '@/types';

const UBA_FI = 'Facultad de Ingeniería - Universidad de Buenos Aires';
const UBA_FI_URL = 'https://www.fi.uba.ar/';

const BANNER_MEDIA_BY_CAREER: Partial<
  Record<string, Pick<EngineeringBranch, 'bannerVideo' | 'bannerGif'>>
> = {
  bioingenieria: {
    bannerVideo: require('../../assets/videos/bioingeniria.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-civil': {
    bannerVideo: require('../../assets/videos/civil.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-mecanica': {
    bannerVideo: require('../../assets/videos/mecanica.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-naval': {
    bannerVideo: require('../../assets/videos/naval.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-energia-electrica': {
    bannerVideo: require('../../assets/videos/electrica.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-quimica': {
    bannerVideo: require('../../assets/videos/quimica.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-electronica': {
    bannerVideo: require('../../assets/videos/electronica.mp4'),
    bannerGif: undefined,
  },
  'licenciatura-analisis-sistemas': {
    bannerVideo: require('../../assets/videos/sistemas.mp4'),
    bannerGif: undefined,
  },
  'ingenieria-informatica': {
    bannerVideo: undefined,
    bannerGif: require('../../assets/videos/informatica.gif'),
  },
  'ingenieria-petroleo': {
    bannerVideo: require('../../assets/videos/petroleo.mp4'),
    bannerGif: undefined,
  },
};

const career = (
  id: string,
  slug: string,
  name: string,
  knowledgeArea: string,
  icon: string,
  bannerImage: any,
  fullDescription: string
): EngineeringBranch => ({
  id,
  slug,
  name,
  shortDescription: '',
  fullDescription,
  knowledgeArea,
  institution: UBA_FI,
  institutionUrl: UBA_FI_URL,
  icon,
  bannerImage,
  ...BANNER_MEDIA_BY_CAREER[id],
  keyAreas: [],
  flagshipProjects: [],
  careerImpact: '',
  technologies: [],
  relatedKeywords: [],
});

export const ENGINEERING_BRANCHES: EngineeringBranch[] = [
  career(
    'bioingenieria',
    'bioingenieria',
    'Bioingeniería',
    'Biomedicina e ingeniería',
    'pulse-outline',
    require('../../assets/images/ingenierias/biomedica.webp'),
    `La Bioingeniería integra los principios de la ingeniería, la física, la electrónica y la informática con las ciencias biológicas y médicas para resolver problemas vinculados al diagnóstico, el tratamiento y la rehabilitación de la salud humana. En la Facultad de Ingeniería de la UBA, la formación combina una sólida base en ciencias exactas con conocimientos específicos de fisiología, procesamiento de señales biológicas e instrumentación médica.\n\nEl campo de acción profesional abarca el diseño, el desarrollo y la certificación de equipamiento biomédico, prótesis, órganos artificiales, biomateriales y sistemas de información hospitalaria. Asimismo, prepara a los graduados para acondicionar espacios clínicos críticos, gestionar tecnología médica en instituciones de salud y garantizar el cumplimiento de las normativas de bioseguridad e higiene.\n\nEn el ámbito científico y productivo, quienes se gradúan en esta especialidad impulsan proyectos de investigación aplicada en medicina nuclear, imágenes médicas, biotecnología y bioprocesos, articulando el trabajo entre hospitales, laboratorios de I+D y empresas de tecnología sanitaria.`
  ),
  career(
    'ingenieria-civil',
    'ingenieria-civil',
    'Ingeniería Civil',
    'Construcción e infraestructura',
    'construct-outline',
    require('../../assets/images/ingenierias/civil.webp'),
    `La Ingeniería Civil es la disciplina histórica fundacional de la FIUBA y se ocupa de proyectar, calcular, dirigir y mantener las obras de infraestructura que sostienen el desarrollo urbano, productivo y territorial. Su plan de estudios abarca desde el análisis estructural y la mecánica de suelos hasta la hidráulica, las vías de comunicación y la gestión ambiental de grandes emprendimientos.\n\nEl ejercicio profesional comprende el diseño y la construcción de edificios de gran altura, puentes, túneles, redes viales y ferroviarias, puertos, aeropuertos, represas y sistemas de saneamiento y abastecimiento de agua potable. Cada proyecto exige evaluar la seguridad estructural, la resistencia de los materiales, el impacto ambiental y la viabilidad económica a lo largo de toda la vida útil de la obra.\n\nTanto en el sector público como en estudios de ingeniería y empresas constructoras, el ingeniero civil lidera equipos multidisciplinarios encargados de planificar el transporte, modernizar ciudades y ejecutar obras energéticas e hidráulicas estratégicas en todo el país.`
  ),
  career(
    'ingenieria-mecanica',
    'ingenieria-mecanica',
    'Ingeniería Mecánica',
    'Diseño y sistemas mecánicos',
    'settings-outline',
    require('../../assets/images/ingenierias/mecanica.webp'),
    `La Ingeniería Mecánica se dedica al diseño, la fabricación, el análisis y el mantenimiento de máquinas, equipos térmicos, sistemas de transporte y procesos de manufactura industrial. La formación en FIUBA profundiza en áreas como termodinámica, mecánica de los fluidos, resistencia de materiales, metalurgia, automatización y diseño asistido por computadora.\n\nLos profesionales de esta rama intervienen en el desarrollo de motores, turbinas, sistemas de climatización y refrigeración, vehículos terrestres y ferroviarios, maquinaria agrícola y líneas robotizadas de producción. También tienen incumbencia directa en el cálculo de recipientes a presión, instalaciones térmicas y ensayos no destructivos de componentes críticos.\n\nSu versatilidad les permite desempeñarse en industrias clave como la automotriz, la siderúrgica, la aeronáutica, la generación de energía y la manufactura avanzada, optimizando la eficiencia mecánica y energética de los sistemas productivos.`
  ),
  career(
    'ingenieria-agrimensura',
    'ingenieria-en-agrimensura',
    'Ingeniería en Agrimensura',
    'Geodesia y catastro',
    'map-outline',
    require('../../assets/images/ingenierias/agrimensura.webp'),
    `La Ingeniería en Agrimensura tiene como objeto el estudio, la medición, la representación gráfica y el ordenamiento jurídico del territorio y la propiedad inmueble. En la FIUBA, la carrera combina herramientas tradicionales de topografía con tecnologías de vanguardia como sistemas satelitales de navegación global (GNSS), fotogrametría con drones, teledetección y sistemas de información geográfica (SIG).\n\nEntre sus actividades principales se encuentran la ejecución de mensuras urbanas y rurales, el replanteo y control geométrico de grandes obras civiles, el relevamiento hidrográfico y el desarrollo de cartografía temática de alta precisión. Además, cumple un rol central en la organización del catastro territorial y en la seguridad jurídica de los derechos reales sobre la tierra.\n\nEl ingeniero agrimensor también realiza determinaciones geodésicas, peritajes judiciales, arbitrajes y tasaciones de inmuebles y campos, aportando información espacial indispensable para la planificación urbana, la obra pública y la gestión ambiental.`
  ),
  career(
    'ingenieria-industrial',
    'ingenieria-industrial',
    'Ingeniería Industrial',
    'Procesos y gestión industrial',
    'business-outline',
    require('../../assets/images/ingenierias/industrial.webp'),
    `La Ingeniería Industrial enfoca los sistemas productivos y de servicios de manera integral, articulando los aspectos tecnológicos, operativos, económicos y humanos de las organizaciones. La propuesta académica de FIUBA brinda herramientas de investigación operativa, control de calidad, logística, economía, diseño de plantas y evaluación de proyectos de inversión.\n\nQuienes ejercen esta especialidad diseñan y optimizan cadenas de suministro, planifican la producción, implementan sistemas de mejora continua y gestionan recursos materiales y energéticos para aumentar la productividad y competitividad de empresas e instituciones. También intervienen en estudios de localización industrial, higiene y seguridad laboral y análisis de impacto ambiental.\n\nPor su visión sistémica y capacidad de gestión, los ingenieros industriales ocupan roles clave tanto en plantas manufactureras como en empresas tecnológicas, entidades financieras, consultoras y organismos públicos.`
  ),
  career(
    'ingenieria-naval',
    'ingenieria-naval',
    'Ingeniería Naval',
    'Arquitectura naval y sistemas marinos',
    'boat-outline',
    require('../../assets/images/ingenierias/naval.webp'),
    `La Ingeniería Naval abarca el proyecto, el cálculo estructural, la construcción, la reparación y la operación de todo tipo de embarcaciones y artefactos flotantes. En la FIUBA, la carrera integra conocimientos de hidrodinámica, arquitectura naval, propulsión marina, estabilidad de buques y tecnología de astilleros.\n\nEl campo laboral incluye el diseño de buques mercantes, pesqueros, remolcadores, embarcaciones deportivas y unidades especializadas para la investigación oceanográfica o la defensa. Asimismo, comprende el proyecto de plataformas offshore para la exploración energética marítima, el diseño de sistemas de propulsión y el equipamiento de puertos y vías navegables.\n\nLos ingenieros navales desempeñan funciones técnicas y de dirección en astilleros, estudios de diseño naval, sociedades de clasificación, empresas navieras y organismos de control marítimo y fluvial.`
  ),
  career(
    'ingenieria-energia-electrica',
    'ingenieria-en-energia-electrica',
    'Ingeniería en Energía Eléctrica',
    'Generación y sistemas eléctricos',
    'flash-outline',
    require('../../assets/images/ingenierias/electrica.webp'),
    `La Ingeniería en Energía Eléctrica estudia los procesos de generación, transporte, distribución, conversión y aprovechamiento eficiente de la energía eléctrica. El plan de estudios de FIUBA aborda tanto los sistemas de potencia de alta y media tensión como el diseño de máquinas eléctricas, protecciones, electrónica de potencia y redes inteligentes.\n\nLos graduados proyectan y dirigen centrales de generación hidroeléctrica, térmica, nuclear, eólica y solar, así como estaciones transformadoras, líneas de transmisión y redes de distribución urbana e industrial. También desarrollan instalaciones eléctricas de baja tensión, sistemas de iluminación y esquemas de accionamiento y control de motores industriales.\n\nFrente a los desafíos de la transición energética, esta carrera resulta estratégica para integrar fuentes renovables a la red nacional, desarrollar sistemas de almacenamiento de energía y mejorar la confiabilidad y sustentabilidad del sistema eléctrico.`
  ),
  career(
    'ingenieria-quimica',
    'ingenieria-quimica',
    'Ingeniería Química',
    'Procesos químicos y materiales',
    'flask-outline',
    require('../../assets/images/ingenierias/quimica.webp'),
    `La Ingeniería Química se dedica al diseño, la operación, el control y la optimización de procesos industriales en los que la materia experimenta transformaciones físicas, químicas o bioquímicas. En la FIUBA, la carrera articula una fuerte formación en química, fisicoquímica y termodinámica con el estudio de fenómenos de transporte, operaciones unitarias e ingeniería de reactores.\n\nLos profesionales diseñan equipos y plantas para sectores tan diversos como la petroquímica, la producción de polímeros, fertilizantes, fármacos, papel, cemento, biocombustibles y nuevos materiales. También desarrollan tecnologías para el tratamiento de efluentes, el control de emisiones y el aprovechamiento de recursos estratégicos como el litio y el hidrógeno.\n\nSu perfil les permite escalar desarrollos desde el laboratorio hasta la producción industrial continua, asegurando estándares de calidad, eficiencia energética y seguridad de procesos.`
  ),
  career(
    'ingenieria-electronica',
    'ingenieria-electronica',
    'Ingeniería Electrónica',
    'Electrónica y telecomunicaciones',
    'hardware-chip-outline',
    require('../../assets/images/ingenierias/electronica.webp'),
    `La Ingeniería Electrónica abarca el diseño, el desarrollo y la aplicación de dispositivos, circuitos y sistemas dedicados al procesamiento de señales, el control automático y las telecomunicaciones. En la FIUBA, la formación profundiza en electrónica analógica y digital, microprocesadores, sistemas embebidos, electromagnetismo, teoría de control y procesamiento digital de señales.\n\nLos graduados proyectan sistemas de comunicaciones inalámbricas y satelitales, redes de fibra óptica, radares, sensores industriales, instrumental de medición y sistemas de automatización y robótica. Además, intervienen en el diseño de circuitos integrados y en el desarrollo de hardware especializado para industrias de alta complejidad.\n\nSu campo de inserción incluye empresas de telecomunicaciones, centros de desarrollo aeroespacial y nuclear, industrias automatizadas, laboratorios de metrología y startups de tecnología electrónica.`
  ),
  career(
    'licenciatura-analisis-sistemas',
    'licenciatura-en-analisis-de-sistemas',
    'Licenciatura en Análisis de Sistemas',
    'Sistemas de información y software',
    'code-slash-outline',
    require('../../assets/images/ingenierias/sistemas.webp'),
    `La Licenciatura en Análisis de Sistemas de la FIUBA forma profesionales especializados en el relevamiento, el diseño, el desarrollo y la gestión de sistemas de información y soluciones de software para organizaciones públicas y privadas. La carrera combina fundamentos sólidos de algoritmia, estructuras de datos, bases de datos e ingeniería de software con conocimientos de gestión organizacional.\n\nEl analista de sistemas actúa como nexo entre las necesidades operativas o de negocio de una institución y las soluciones tecnológicas que permiten resolverlas. Entre sus tareas se destacan el modelado de procesos, la arquitectura de aplicaciones, la administración de bases de datos, el aseguramiento de la calidad del software y la coordinación de equipos de desarrollo.\n\nCon una rápida inserción en el sector tecnológico, los graduados se desempeñan como analistas funcionales, arquitectos de software, líderes de proyecto y consultores de transformación digital en todo tipo de industrias.`
  ),
  career(
    'ingenieria-informatica',
    'ingenieria-informatica',
    'Ingeniería en Informática',
    'Informática y sistemas computacionales',
    'laptop-outline',
    require('../../assets/images/ingenierias/informatica.webp'),
    `La Ingeniería en Informática aborda el diseño y la construcción de sistemas computacionales complejos, integrando el desarrollo de software de gran escala con el conocimiento profundo de la arquitectura de computadoras, los sistemas operativos y las redes de datos. En la FIUBA, el plan de estudios incluye áreas como inteligencia artificial, ciencia de datos, sistemas distribuidos, seguridad informática e ingeniería de software.\n\nLos ingenieros en informática proyectan y dirigen infraestructuras críticas de procesamiento, plataformas en la nube, sistemas de tiempo real, soluciones de ciberseguridad y modelos de aprendizaje automático aplicados a problemas científicos e industriales. También tienen incumbencia en la auditoría de sistemas, el peritaje informático y la dirección de proyectos tecnológicos de alta complejidad.\n\nGracias a su formación analítica y de ingeniería, lideran áreas de innovación, arquitectura tecnológica e investigación y desarrollo tanto en empresas de software como en organismos científicos y sectores productivos.`,
  ),
  career(
    'ingenieria-alimentos',
    'ingenieria-en-alimentos',
    'Ingeniería en Alimentos',
    'Procesos alimentarios',
    'nutrition-outline',
    require('../../assets/images/ingenierias/alimentos.webp'),
    `La Ingeniería en Alimentos aplica los principios de la ingeniería de procesos, la química y la microbiología a la transformación, conservación, envasado y distribución de productos alimenticios. En la FIUBA, la carrera prepara profesionales capaces de diseñar tecnologías que garanticen la inocuidad, el valor nutricional y la calidad sensorial de los alimentos a escala industrial.\n\nEl ejercicio profesional abarca el proyecto y la dirección de plantas elaboradoras, la selección de maquinaria y líneas de procesamiento térmico o biotecnológico, el desarrollo de nuevos productos y el diseño de envases activos y sustentables. Además, comprende la implementación de sistemas de gestión de calidad y el cumplimiento de las normativas bromatológicas nacionales e internacionales.\n\nEn un sector estratégico para la economía argentina, los ingenieros en alimentos impulsan la agregación de valor en origen, la reducción de desperdicios y la innovación en toda la cadena agroalimentaria.`
  ),
  career(
    'ingenieria-petroleo',
    'ingenieria-en-petroleo',
    'Ingeniería en Petróleo',
    'Exploración y producción petrolera',
    'water-outline',
    require('../../assets/images/ingenierias/petroleo.webp'),
    `La Ingeniería en Petróleo se especializa en las tecnologías vinculadas a la exploración, perforación, evaluación, desarrollo y explotación de yacimientos de hidrocarburos convencionales y no convencionales. En la FIUBA, la carrera combina fundamentos de geología, mecánica de fluidos y termodinámica con ingeniería de reservorios, perforación de pozos y procesamiento primario en yacimiento.\n\nLos graduados diseñan programas de perforación y terminación de pozos, planifican estrategias de recuperación primaria, secundaria y asistida (EOR) y gestionan instalaciones de superficie para la captación, separación y acondicionamiento de petróleo y gas natural. Todo ello bajo estrictos protocolos de seguridad operativa y preservación ambiental.\n\nSu formación también contempla la operación en yacimientos costa afuera (offshore) y la integración con nuevas tecnologías de transición energética, desempeñándose en operadoras energéticas, empresas de servicios petroleros y organismos técnicos del sector.`
  ),
];