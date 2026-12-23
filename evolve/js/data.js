// Contenido fijo de EVOLVE: alimentos, ejercicios, rutinas, retos y guías.

// Valores por 100 g, redondeados, de tablas generales de composición (tipo USDA). Son aproximados
// y así se marcan en la app; la etiqueta del producto manda.
// [nombre, kcal, proteína, hidratos, grasa, ración habitual en g]
const FOODS = [
['Arroz blanco (crudo)',360,7,79,0.6,80],['Arroz blanco (cocido)',130,2.7,28,0.3,200],
['Pasta (cruda)',371,13,75,1.5,80],['Pasta (cocida)',158,5.8,31,0.9,200],
['Patata (cruda)',77,2,17,0.1,250],['Boniato (crudo)',86,1.6,20,0.1,250],
['Avena',379,13,67,6.5,50],['Pan blanco',265,9,49,3.2,60],['Pan integral',247,13,41,3.4,60],
['Pechuga de pollo (cruda)',120,22.5,0,2.6,150],['Pechuga de pollo (cocinada)',165,31,0,3.6,120],
['Pechuga de pavo (cruda)',114,23.7,0.1,1.5,150],['Ternera picada 10 % grasa (cruda)',176,20,0,10,150],
['Lomo de cerdo (crudo)',143,21,0,5.7,150],['Huevo entero',143,12.6,0.7,9.5,120],['Clara de huevo',52,10.9,0.7,0.2,100],
['Salmón (crudo)',208,20,0,13,150],['Merluza (cruda)',90,18,0,1.3,180],['Atún al natural (escurrido)',116,25.5,0,0.8,80],
['Gambas (peladas)',85,20,0,0.5,120],['Leche entera',61,3.2,4.8,3.3,250],['Leche semidesnatada',50,3.3,4.8,2,250],
['Yogur natural',61,3.5,4.7,3.3,125],['Yogur griego 0 %',59,10,3.6,0.4,170],['Queso mozzarella',300,22,2.2,22,50],
['Lentejas (secas)',352,24.6,63,1.1,70],['Lentejas (cocidas)',116,9,20,0.4,200],['Garbanzos (cocidos)',164,8.9,27,2.6,200],
['Alubias blancas (cocidas)',139,9.7,25,0.4,200],['Tofu firme',144,17,2.8,8.7,125],
['Plátano',89,1.1,23,0.3,120],['Manzana',52,0.3,14,0.2,180],['Naranja',47,0.9,12,0.1,180],['Fresas',32,0.7,7.7,0.3,150],['Uvas',69,0.7,18,0.2,120],
['Brócoli',34,2.8,6.6,0.4,200],['Tomate',18,0.9,3.9,0.2,150],['Lechuga',15,1.4,2.9,0.2,80],['Zanahoria',41,0.9,9.6,0.2,100],
['Espinacas',23,2.9,3.6,0.4,100],['Pimiento rojo',31,1,6,0.3,120],['Cebolla',40,1.1,9.3,0.1,80],['Calabacín',17,1.2,3.1,0.3,200],
['Aguacate',160,2,8.5,14.7,80],['Aceite de oliva',884,0,0,100,10],['Almendras',579,21,22,50,25],['Nueces',654,15,14,65,25],
['Crema de cacahuete',588,25,20,50,20],['Miel',304,0.3,82,0,15],['Chocolate negro 70-85 %',598,7.8,46,43,20]
].map((f,i)=>({id:'b'+i,n:f[0],k:f[1],p:f[2],c:f[3],f:f[4],s:f[5],e:1}));

const MEALS = [['des','Desayuno'],['alm','Almuerzo'],['com','Comida'],['mer','Merienda'],['cen','Cena']];

// lugar: g gimnasio, h casa · bw: se progresa por repeticiones
const EXERCISES = [
{n:'Sentadilla',m:'Pierna',l:'g',t:'Pies firmes, rodillas en la línea del pie y baja hasta donde mantengas la espalda neutra.'},
{n:'Press banca',m:'Pecho',l:'g',t:'Escápulas juntas y pies apoyados. Baja controlado al pecho. Usa topes o pide ayuda.'},
{n:'Remo con barra',m:'Espalda',l:'g',t:'Torso inclinado y quieto. Lleva los codos atrás, sin tirones.'},
{n:'Dominadas',m:'Espalda',l:'gh',bw:1,t:'Empieza colgado y sube llevando el pecho a la barra. Con goma si aún no salen.'},
{n:'Jalón al pecho',m:'Espalda',l:'g',t:'Lleva la barra a la parte alta del pecho sin echarte hacia atrás.'},
{n:'Peso muerto rumano',m:'Femoral',l:'g',t:'Cadera atrás, rodillas algo flexionadas y la barra pegada a las piernas.'},
{n:'Elevaciones laterales',m:'Hombro',l:'gh',t:'Sube hasta la altura del hombro con poco peso y sin balanceo.'},
{n:'Press militar',m:'Hombro',l:'g',t:'Aprieta abdomen y glúteos. Empuja sin arquear la zona lumbar.'},
{n:'Prensa',m:'Pierna',l:'g',t:'Baja sin que la cadera se despegue del respaldo.'},
{n:'Curl femoral',m:'Femoral',l:'g',t:'Sube rápido y baja en unos 3 segundos.'},
{n:'Curl de bíceps',m:'Brazo',l:'gh',t:'Codos quietos junto al cuerpo.'},
{n:'Extensión de tríceps',m:'Brazo',l:'g',t:'Codos fijos y extensión completa.'},
{n:'Gemelo de pie',m:'Pierna',l:'gh',t:'Pausa de un segundo arriba y otra abajo.'},
{n:'Flexiones',m:'Pecho',l:'gh',bw:1,t:'Cuerpo en línea. Apoya las manos en alto si te cuestan.'},
{n:'Flexiones en pica',m:'Hombro',l:'h',bw:1,t:'Cadera alta y la cabeza baja entre las manos.'},
{n:'Remo con mochila',m:'Espalda',l:'h',t:'Apoya una mano y lleva el codo hacia la cadera.'},
{n:'Sentadilla con mochila',m:'Pierna',l:'h',t:'Mochila al pecho, baja despacio y sube con fuerza.'},
{n:'Zancadas',m:'Pierna',l:'gh',t:'Paso largo, tronco erguido. Repeticiones por pierna.'},
{n:'Rumano con mochila',m:'Femoral',l:'h',t:'Cadera atrás y espalda larga; nota el estiramiento detrás del muslo.'},
{n:'Puente de glúteo',m:'Glúteo',l:'gh',bw:1,t:'Aprieta arriba un segundo, sin arquear la espalda.'},
{n:'Plancha (segundos)',m:'Core',l:'gh',bw:1,t:'Anota segundos en lugar de repeticiones. Glúteos y abdomen firmes.'},
{n:'Dead bug',m:'Core',l:'gh',bw:1,t:'La zona lumbar no se despega del suelo.'}
];
const r=(id,n,l,k,ex)=>({id,n,l,k,ex:ex.map(([e,s,reps,rest])=>({e,s,r:reps,rest}))});
const ROUTINES = [
r('gA','Cuerpo completo A','g','full',[['Sentadilla',3,8,150],['Press banca',3,8,150],['Remo con barra',3,10,120],['Elevaciones laterales',3,15,60],['Plancha (segundos)',3,40,60]]),
r('gB','Cuerpo completo B','g','full',[['Peso muerto rumano',3,10,150],['Press militar',3,8,120],['Jalón al pecho',3,10,120],['Prensa',3,12,120],['Curl de bíceps',2,12,60]]),
r('gT','Torso','g','split',[['Press banca',3,8,150],['Remo con barra',3,10,120],['Press militar',3,10,120],['Dominadas',3,6,150],['Elevaciones laterales',3,15,60],['Extensión de tríceps',2,12,60]]),
r('gP','Pierna','g','split',[['Sentadilla',3,8,150],['Peso muerto rumano',3,10,150],['Prensa',3,12,120],['Curl femoral',3,12,90],['Gemelo de pie',3,15,60]]),
r('hA','Cuerpo completo A','h','full',[['Sentadilla con mochila',3,12,90],['Flexiones',3,10,90],['Remo con mochila',3,12,90],['Puente de glúteo',3,15,60],['Plancha (segundos)',3,40,60]]),
r('hB','Cuerpo completo B','h','full',[['Zancadas',3,10,90],['Flexiones en pica',3,8,90],['Rumano con mochila',3,12,90],['Remo con mochila',3,12,90],['Dead bug',3,10,60]]),
r('hT','Torso','h','split',[['Flexiones',4,10,90],['Remo con mochila',4,12,90],['Flexiones en pica',3,8,90],['Elevaciones laterales',3,15,60],['Curl de bíceps',3,12,60]]),
r('hP','Pierna','h','split',[['Sentadilla con mochila',4,12,90],['Zancadas',3,10,90],['Rumano con mochila',3,12,90],['Puente de glúteo',3,15,60],['Gemelo de pie',3,20,45]])
];

const GOALS = {musculo:['Ganar músculo','Superávit pequeño y fuerza progresiva'],definir:['Perder grasa y mantener músculo','Déficit moderado, proteína alta y fuerza'],comp:['Mejorar composición corporal','Ganar algo de músculo y perder grasa poco a poco'],fuerza:['Mantener peso y ganar fuerza','Comer lo que gastas y subir cargas'],condicion:['Mejorar condición física','Más energía, movilidad y resistencia']};
const ACTIVITY = {bajo:['Casi siempre sentado',1.3],ligero:['Algo de movimiento',1.45],medio:['Activo, camino bastante',1.6],alto:['Trabajo físico o mucho deporte',1.75]};
const SKIN = {normal:'Normal',seca:'Seca',grasa:'Grasa',mixta:'Mixta',sensible:'Sensible'};
const ISSUES = {acne:'Acné',marcas:'Marcas',brillos:'Brillos',sequedad:'Sequedad',rojeces:'Rojeces',hinchazon:'Hinchazón'};
const PERSONAL = {disciplina:'Más disciplina',seguridad:'Más seguridad',amigos:'Ampliar mi círculo',citas:'Conocer a alguien',ventas:'Vender mejor',energia:'Tener más energía',imagen:'Cuidar mi imagen',dormir:'Dormir mejor'};
const WD = ['L','M','X','J','V','S','D'], WDL=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];

const AREAS = {
fis:{n:'Presencia física',i:'shirt',tips:[
 ['Postura','Costillas sobre la cadera, hombros sueltos y mentón neutro. No se trata de ir rígido: revisa la postura cada vez que cruces una puerta.'],
 ['Higiene','Ducha diaria, desodorante, dientes dos veces al día, uñas cortas y ropa limpia. El perfume, dos pulsaciones: que se note al acercarse, no al entrar.'],
 ['Vestimenta','Ajuste antes que marca. La costura del hombro cae en el hombro y el bajo no se arruga. Con cinco prendas básicas bien ajustadas vas sobrado.'],
 ['Corte de pelo','Enseña una foto a tu barbero y pregunta qué va con tu pelo. Repásalo cada 3-5 semanas y mantén nuca y patillas.'],
 ['Cuidado personal','Cejas, barba y zapatos limpios. Diez minutos la noche anterior evitan improvisar por la mañana.']]},
car:{n:'Carácter',i:'shield',tips:[
 ['Cumplir promesas','Promete menos y cumple todo. Si no vas a llegar, avisa antes de la hora, no después.'],
 ['Responsabilidad','Cambia «es que…» por «fallé en esto y voy a hacer esto». Sin castigarte y sin excusas.'],
 ['Autocontrol','Entre lo que sientes y lo que haces cabe una pausa. Diez segundos, una respiración larga, y luego contestas.'],
 ['Disciplina','Hazlo fácil: deja la ropa preparada y empieza por dos minutos. La constancia sale del entorno, no de las ganas.'],
 ['Decir que no','«Gracias por pensar en mí, esta vez no puedo.» No hace falta justificarse más.']]},
con:{n:'Confianza',i:'eye',tips:[
 ['Seguridad al hablar','Termina las frases sin bajar el volumen y no pidas perdón por opinar.'],
 ['Contacto visual','Mira 3-5 segundos, aparta la vista con calma y vuelve. Fijar la mirada sin pausa incomoda.'],
 ['Control de nervios','Inhala 4 segundos y exhala 6, durante un minuto. Los nervios bajan al actuar, no antes.'],
 ['Lenguaje corporal','Manos visibles, movimientos sin prisa y cuerpo orientado hacia quien te habla.']]},
rel:{n:'Relaciones',i:'heart',tips:[
 ['Mostrar interés','Sé claro y sencillo: «Me gusta hablar contigo, ¿tomamos un café el jueves?». Sin juegos ni técnicas.'],
 ['Escuchar','Pregunta por lo último que te han dicho antes de contar lo tuyo.'],
 ['Respetar límites','Un no, un «ya veremos» o un silencio son un no. Agradécelo y sigue con normalidad.'],
 ['No depender de la aprobación','Que alguien no conecte contigo no dice cuánto vales. Mantén tus planes, tus amigos y tus metas.']]}
};
const CH = [ // retos de presencia: [id, área, texto, 1 si es semanal]
['f1','fis','Revisa tu postura cinco veces a lo largo del día'],['f2','fis','Deja preparada esta noche la ropa de mañana'],['f3','fis','Uñas, cejas y barba: diez minutos de repaso'],['f4','fis','Limpia los zapatos que más usas'],['f5','fis','Camina diez minutos sin móvil, erguido y sin prisa'],
['c1','car','Cumple hoy algo pequeño que llevas aplazando'],['c2','car','Di que no a algo que no quieres hacer, con educación'],['c3','car','Espera diez segundos antes de contestar a algo que te moleste'],['c4','car','Reconoce un error sin añadir un «es que»'],['c5','car','Trabaja 25 minutos con el móvil en otra habitación'],
['o1','con','Mantén el contacto visual al saludar y al despedirte'],['o2','con','Da tu opinión en una conversación sin pedir perdón'],['o3','con','Haz un minuto de respiración 4-6 antes de algo que te ponga nervioso'],['o4','con','Habla con las manos visibles y sin moverlas de más'],['o5','con','Pide algo que normalmente no pedirías'],
['r1','rel','Haz dos preguntas a alguien antes de hablar de ti'],['r2','rel','Dale las gracias a alguien por algo concreto'],['r3','rel','Escribe a un amigo con el que hace tiempo que no hablas'],['r4','rel','Escucha a alguien sin dar consejos'],['r5','rel','Haz un cumplido sobre una decisión o un esfuerzo, no sobre el físico'],
['w1','fis','Revisa tu armario y aparta lo que no te queda bien',1],['w2','car','Elige una promesa para esta semana y cúmplela entera',1],['w3','con','Habla en público: una reunión, un brindis o una pregunta en clase',1],['w4','rel','Organiza tú un plan con alguien',1],['w5','car','Ten esa conversación pendiente que estás evitando',1],['w6','fis','Pide cita para el corte de pelo o repásalo',1]
].map(([id,a,t,w])=>({id,a,t,w:!!w}));

const SOCIAL = [ // retos por nivel, 1 a 5
['s11',1,'Saluda por su nombre a dos personas'],['s12',1,'Mira a los ojos al pedir en una tienda o cafetería'],['s13',1,'Habla un poco más despacio durante todo el día'],['s14',1,'Pregunta «¿qué tal el día?» y espera la respuesta'],['s15',1,'Graba un audio de un minuto y escúchalo'],
['s21',2,'Inicia una conversación corta con alguien que conoces poco'],['s22',2,'Haz una pregunta abierta: que no se conteste con sí o no'],['s23',2,'Repite con tus palabras lo que te cuentan antes de opinar'],['s24',2,'Llama por teléfono en lugar de escribir'],['s25',2,'Cambia tres muletillas por una pausa'],
['s31',3,'Habla con una persona nueva durante dos minutos'],['s32',3,'Cuenta una anécdota con principio, giro y final'],['s33',3,'Preséntate tú primero en un grupo'],['s34',3,'Recuerda un detalle de alguien y pregúntale por él'],['s35',3,'Cierra una conversación con naturalidad: «me alegro de verte, voy tirando»'],
['s41',4,'Propón un plan concreto, con día y hora'],['s42',4,'Entra en una conversación de grupo y aporta algo'],['s43',4,'Lleva la contraria con respeto y argumentos'],['s44',4,'Presenta a dos personas que no se conocen'],['s45',4,'Pide a alguien de confianza que te diga cómo te expresas'],
['s51',5,'Habla ante varias personas durante dos minutos'],['s52',5,'Pregunta directamente por algo que te interesa, aunque puedan decir que no'],['s53',5,'Resuelve un malentendido cara a cara'],['s54',5,'Conoce a tres personas en un mismo evento'],['s55',5,'Explica una idea compleja en un minuto a alguien ajeno al tema']
].map(([id,l,t])=>({id,l,t}));
const LEVELS=['','Calentar','Conectar','Abrirte','Proponer','Liderar'];

const PRACTICE = [
{id:'p1',n:'Audio de un minuto',i:'mic',rec:1,d:'Elige un tema, graba y escúchate una sola vez. Anota una cosa buena y una por mejorar.',q:['¿Qué has hecho hoy que te haya salido bien?','Explica tu trabajo a alguien de diez años.','Recomienda un sitio de tu ciudad.','Cuenta un error del que aprendiste.','¿Qué te gustaría haber logrado en un año?']},
{id:'p2',n:'Hablar más despacio',i:'timer',read:1,d:'Lee el texto en voz alta. La app calcula tu ritmo: entre 120 y 150 palabras por minuto se entiende muy bien.'},
{id:'p3',n:'Escucha activa',i:'users',d:'En tu próxima conversación: 1) deja terminar, 2) resume en una frase, 3) pregunta por un detalle. Solo después cuenta lo tuyo.'},
{id:'p4',n:'Contar una historia',i:'book-open',d:'Tres frases: dónde estabas, qué cambió y qué aprendiste. Ensáyala en voz alta dos veces y úsala hoy.'}
];
const READING='Hablar despacio no significa hablar con desgana. Significa dar a cada idea el espacio que necesita. Cuando haces una pausa, la otra persona piensa en lo que has dicho y tú piensas en lo que vas a decir. La mayoría corremos porque tememos perder la atención, y al correr la perdemos. Prueba a terminar cada frase con calma, respira y sigue. Notarás que te escuchan mejor y que tú también te escuchas.';
const SALES = [
{id:'v1',n:'Abrir sin vender',d:'Di quién eres, por qué escribes a esa persona en concreto y pide permiso para seguir. Una frase para cada cosa.',e:'«Hola, soy [tu nombre]. He visto que [algo concreto de su negocio]. ¿Te pillo bien para una pregunta rápida?»'},
{id:'v2',n:'Preguntas que descubren',d:'Practica estas tres y calla después de cada una. Quien pregunta bien no necesita empujar.',e:'¿Cómo lo hacéis ahora? · ¿Qué es lo que más tiempo os quita? · ¿Qué tendría que pasar para que valiera la pena cambiarlo?'},
{id:'v3',n:'Explicar en 30 segundos',d:'Problema, qué haces y qué cambia en el día a día. Sin tecnicismos y sin prometer resultados que no controlas.',e:'«Hay negocios que pierden mensajes mientras trabajan. Yo preparo un asistente que contesta y les deja la lista de quién ha escrito.»'},
{id:'v4',n:'Pedir el siguiente paso',d:'Propón una acción pequeña con día y hora. Si la respuesta es no, agradécelo y pregunta si puedes volver más adelante.',e:'«¿Te lo enseño el jueves a las 10? Son quince minutos y decides con calma.»'}
];
const OBJECTIONS=[['Es caro.','Pregunta con qué lo compara y vuelve al problema: «¿Caro respecto a qué? Lo pregunto para ver si encaja o no contigo».'],['Me lo tengo que pensar.','Acepta y concreta: «Claro. ¿Qué parte te hace dudar? Así te mando justo eso».'],['Ahora no tengo tiempo.','Respeta y ofrece una alternativa pequeña: «Lo entiendo. ¿Te va mejor un audio de un minuto o te llamo el martes?».'],['Ya tengo a alguien que lo hace.','Interésate sin atacar: «Estupendo. ¿Qué es lo que mejor te funciona? ¿Hay algo que echas en falta?».'],['No me interesa.','Cierra bien: «Gracias por decírmelo claro. Que vaya muy bien». Insistir solo quema el contacto.'],['Mándame información.','Averigua qué necesita: «Te la mando. ¿Qué te gustaría ver primero, ejemplos o cómo funciona?».']];

const DEF_AM=[{id:'a1',n:'Limpiador suave'},{id:'a2',n:'Hidratante'},{id:'a3',n:'Protector solar SPF 50'}];
const DEF_PM=[{id:'n1',n:'Limpiador'},{id:'n2',n:'Tratamiento según tu piel'},{id:'n3',n:'Hidratante'}];
const CARE_INFO = [
['Acné: lo que suele ayudar','Limpieza suave dos veces al día, hidratante no comedogénica y protector solar. Sin frotar ni tocar los granos. Cualquier cambio necesita entre 8 y 12 semanas: si cambias de producto cada semana, no sabrás qué funciona.'],
['Tratamientos sin receta','El peróxido de benzoilo (2,5-5 %) y el ácido salicílico se usan en acné leve. Empieza con poca cantidad en noches alternas y no estrenes dos a la vez. El peróxido destiñe toallas y ropa. No los uses sobre piel irritada o con heridas, ni si eres alérgico a sus componentes (con el salicílico, atención a la alergia a la aspirina). Para si hay quemazón intensa, hinchazón o ronchas. Pregunta en la farmacia si tomas medicación, y al médico en caso de embarazo.','w'],
['Retinoides y medicación','Adapaleno, tretinoína, antibióticos e isotretinoína los pauta un médico. Los retinoides no se usan durante el embarazo ni al buscarlo, y aumentan la sensibilidad al sol. No uses los de otra persona.','w'],
['Cara hinchada: causas habituales','Dormir poco, alcohol, comidas muy saladas, alergias o dormir boca abajo pueden hinchar la cara por la mañana. Ayudan dormir bien, moderar ultraprocesados y moverte. El agua fría baja la hinchazón solo un rato, y los masajes no eliminan grasa.'],
['Higiene que se nota','Cambia la funda de la almohada una o dos veces por semana, limpia el móvil, lávate la cara después de entrenar y no compartas toallas ni maquinillas.'],
['Cuándo ir al médico','Dermatólogo: acné que duele, deja marcas, te afecta al ánimo o no mejora en 12 semanas. Médico de cabecera: hinchazón que no se va, de un solo lado o que apareció al empezar una medicación. Urgencias (112): hinchazón repentina de labios, lengua o cara, sobre todo si cuesta respirar.','w']
];
const FOOD_TIPS = [
['Cómo pesar bien','Pon el plato en la báscula, pulsa tara y añade el alimento. Pesa siempre en el mismo estado y elige ese en la lista: 80 g de arroz crudo no son 80 g de arroz cocido.'],
['Crudo o cocinado','El arroz y la pasta absorben agua y pesan entre dos y tres veces más al cocerse. La carne la pierde. Lo más fiable es pesar en crudo.'],
['Lo que más se escapa','Aceite, frutos secos, salsas y bebidas. Pon el plato en la báscula, tara, y echa el aceite directamente para saber cuánto usas.'],
['Etiquetas','Usa la columna «por 100 g», no la de ración. Si el envase no coincide con nuestra lista, manda el envase: créalo como alimento propio.'],
['Una comida completa','Una fuente de proteína, una de hidratos, verdura o fruta y algo de grasa. Si falta tiempo: legumbre de bote, huevos y una fruta.'],
['Sin obsesionarse','Un día suelto no cambia nada, ni para bien ni para mal. Si pesar la comida te agobia, oculta las calorías en Perfil y habla con un profesional.']
];
