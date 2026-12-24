// Every word on the site, [English, Arabic]. The facts come from Ahmed's CV.
window.T = {
  skip: ['Skip to my work', 'انتقل إلى أعمالي'], name: ['Ahmed AlAbbasi', 'أحمد العباسي'],
  nWork: ['Work', 'أعمالي'], nSkills: ['Skills', 'مهاراتي'], nCerts: ['Certifications', 'شهاداتي'], nAbout: ['About', 'عنّي'], nContact: ['Contact', 'تواصل معي'], nCv: ['CV', 'السيرة الذاتية'], menu: ['Menu', 'القائمة'],
  lead: ['I’m a Red Hat Certified Engineer focused on DevOps and cloud.', 'مهندس معتمد من Red Hat، ومجالي DevOps والحوسبة السحابية.'],
  side: ['Based in Cairo and Dubai, and open to relocation.', 'أقيم بين القاهرة ودبي، ومستعد للانتقال للعمل.'],
  seeWork: ['See what I built', 'شاهد ما بنيته'], emailMe: ['Email me', 'راسلني'],
  state: ['Behind every app there are servers that someone has to build, connect and protect. That’s the work I trained for.', 'خلف كل تطبيق خوادم يجب أن يبنيها أحدهم ويربطها ويحميها. هذا هو العمل الذي تدرّبت عليه.'],

  workH: ['A cloud network I built on AWS', 'شبكة سحابية بنيتها على AWS'],
  workP: ['In 2024 I spent six months as a DevOps trainee at the Digital Egypt Pioneers Initiative in Cairo. This is a model of what I designed and deployed there. Scroll to build it.', 'في عام 2024 أمضيت ستة أشهر متدرّبًا في DevOps ضمن مبادرة رواد مصر الرقمية بالقاهرة. هذا نموذج لما صمّمته ونشرته هناك. مرّر للأسفل لتركيبه.'],
  s1: ['Its own private network', 'شبكة خاصة بها'], p1: ['Everything sits inside a custom VPC, a private network on AWS. Security groups decide what is allowed to talk to what.', 'كل شيء داخل شبكة VPC مخصّصة، وهي شبكة خاصة على AWS. ومجموعات الأمان تحدّد من يُسمح له بالاتصال بمن.'],
  s2: ['One way in', 'مدخل واحد'], p2: ['The jump server is the front door. It hosts NGINX, the web server, and it’s the way to reach the private machines over SSH.', 'خادم العبور (Jump server) هو الباب الأمامي. يستضيف خادم الويب NGINX، ومنه يتم الوصول إلى الأجهزة الخاصة عبر SSH.'],
  s3: ['The private side', 'الجانب الخاص'], p3: ['Behind it are the Jenkins server, which runs the CI/CD pipeline, and the Docker host, which runs the applications in containers.', 'خلفه خادم Jenkins الذي يشغّل خط CI/CD، ومضيف Docker الذي يشغّل التطبيقات داخل حاويات.'],
  s4: ['Set up by code', 'إعداد بالكود'], p4: ['Ansible playbooks install Docker, configure Jenkins and set up NGINX, instead of someone doing it by hand on every machine.', 'ملفات Ansible تثبّت Docker وتضبط Jenkins وتُعدّ NGINX، بدلًا من إعداد كل جهاز يدويًا.'],
  s5: ['Now test it', 'جرّبها الآن'], p5: ['Choose a request and watch where the network lets it go.', 'اختر طلبًا وشاهد إلى أين تسمح له الشبكة بالوصول.'],
  tWeb: ['Open the website', 'افتح الموقع'], tDirect: ['Connect straight to the Docker host', 'اتصل بمضيف Docker مباشرة'], tJump: ['Connect through the jump server', 'اتصل عبر خادم العبور'], tShip: ['Ship a change', 'انشر تحديثًا'],
  rWeb: ['Answered by NGINX on the jump server.', 'أجاب NGINX على خادم العبور.'],
  rDirect: ['Refused. The Docker host is private, so connections from outside stop at the security group.', 'مرفوض. مضيف Docker خاص، لذلك تتوقف الاتصالات الخارجية عند مجموعة الأمان.'],
  rJump: ['Connected. SSH goes to the jump server first, then on to the private machine.', 'تمّ الاتصال. يمرّ SSH بخادم العبور أولًا، ثم يصل إلى الجهاز الخاص.'],
  rShip: ['Shipped. Jenkins ran the pipeline and the new container started on the Docker host.', 'تمّ النشر. شغّل Jenkins خط CI/CD وبدأت الحاوية الجديدة على مضيف Docker.'],
  hint: ['Drag to turn it', 'اسحب لتدويره'],
  note: ['A simplified model. It isn’t connected to real servers.', 'نموذج مبسّط وغير متصل بخوادم حقيقية.'],
  lNet: ['Internet', 'الإنترنت'], lSg: ['Security group', 'مجموعة أمان'], lJump: ['Jump server', 'خادم العبور'], lJen: ['Jenkins server', 'خادم Jenkins'], lDoc: ['Docker host', 'مضيف Docker'], lAns: ['Ansible', 'Ansible'], lPub: ['Public side', 'الجانب العام'], lPri: ['Private side', 'الجانب الخاص'],

  skillsH: ['What I work with', 'ما أعمل به'],
  k1: ['Cloud', 'السحابة'], t1: ['AWS (EC2, VPC, security groups) and Oracle Cloud', '\u2066AWS\u2069 (\u2066EC2\u2069 و\u2066VPC\u2069 ومجموعات الأمان) و\u2066Oracle Cloud\u2069'], d1: ['Where the machines live.', 'المكان الذي تعمل فيه الأجهزة.'],
  k2: ['Operating systems', 'أنظمة التشغيل'], t2: ['Red Hat Linux and Ubuntu', '\u2066Red Hat Linux\u2069 و\u2066Ubuntu\u2069'], d2: ['What every machine runs on.', 'ما يعمل عليه كل جهاز.'],
  k3: ['Containers', 'الحاويات'], t3: ['Docker and Podman', '\u2066Docker\u2069 و\u2066Podman\u2069'], d3: ['How an app is packed so it runs the same everywhere.', 'طريقة تغليف التطبيق ليعمل بالشكل نفسه في كل مكان.'],
  k4: ['Orchestration', 'إدارة الحاويات'], t4: ['Kubernetes and OpenShift', '\u2066Kubernetes\u2069 و\u2066OpenShift\u2069'], d4: ['What keeps many containers running together.', 'ما يُبقي حاويات كثيرة تعمل معًا.'],
  k5: ['Automation', 'الأتمتة'], t5: ['Ansible, Jenkins, Git and GitHub', '\u2066Ansible\u2069 و\u2066Jenkins\u2069 و\u2066Git\u2069 و\u2066GitHub\u2069'], d5: ['What builds, configures and ships everything below it.', 'ما يبني كل ما تحته ويضبطه وينشره.'],

  certsH: ['Certifications', 'الشهادات'], certsP: ['Three are from Red Hat. Its exams give you a live system and a list of tasks, with no multiple choice.', 'ثلاث منها من Red Hat، واختباراتها عملية: نظام حقيقي وقائمة مهام، من دون أسئلة اختيار من متعدد.'],

  aboutH: ['Experience and education', 'الخبرة والتعليم'],
  a1: ['I graduated in computer science from Helwan University in 2025. I’m most interested in telecom, cloud-native systems and learning the next thing.', 'تخرّجت في علوم الحاسب من جامعة حلوان عام 2025. أهتم بالاتصالات والأنظمة السحابية وبالتعلّم المستمر.'],
  a2: ['I’m looking for a DevOps or cloud engineer role, in Egypt, the UAE or anywhere else.', 'أبحث عن وظيفة مهندس DevOps أو مهندس حوسبة سحابية، في مصر أو الإمارات أو أي مكان آخر.'],
  photo: ['Ahmed AlAbbasi in a white shirt', 'أحمد العباسي بقميص أبيض'],

  endH: ['Hiring for DevOps or cloud?', 'تبحث عن مهندس DevOps أو سحابة؟'], endP: ['Send me an email, or find me on LinkedIn.', 'راسلني بالبريد الإلكتروني أو تجدني على LinkedIn.'],
  copy: ['Copy email', 'انسخ البريد'], copied: ['Copied', 'تمّ النسخ'], link: ['LinkedIn', 'LinkedIn'], top: ['Back to the top', 'العودة إلى الأعلى'],
  close: ['Close', 'إغلاق'], cvText: ['Read it here', 'اقرأها هنا'], cvPdf: ['PDF', 'PDF'], cvSave: ['Download PDF', 'نزّل ملف PDF'], cvNo: ['Your browser blocked the download. You can read all the pages here.', 'منع المتصفح التنزيل. يمكنك قراءة كل الصفحات هنا.'], cvPage: ['Page', 'صفحة'], cvRole: ['DevOps and cloud', 'DevOps والحوسبة السحابية'], cvPlace: ['Cairo, Egypt and Dubai, UAE', 'القاهرة، مصر ودبي، الإمارات'],
  cSum: ['Summary', 'نبذة'], cSumT: ['Red Hat certified in OpenShift administration, Linux engineering and system administration. Strong foundation in Linux, cloud infrastructure (AWS and Oracle), automation (Ansible) and containers (Docker and Podman). Looking for a DevOps or cloud engineer role.', 'معتمد من Red Hat في إدارة OpenShift وهندسة Linux وإدارة الأنظمة. أساس قوي في Linux والبنية السحابية (AWS وOracle) والأتمتة (Ansible) والحاويات (Docker وPodman). أبحث عن وظيفة مهندس DevOps أو مهندس حوسبة سحابية.'],
  cCert: ['Certifications', 'الشهادات'], cSkill: ['Technical skills', 'المهارات التقنية'], cExp: ['Experience', 'الخبرة'], cEdu: ['Education', 'التعليم'], cLang: ['Languages', 'اللغات'], cMore: ['Additional information', 'معلومات إضافية']
};
window.MAIL = 'ahmedalaabbasi@gmail.com'; window.LINKEDIN = 'https://www.linkedin.com/in/ahmedalabbasi';
// name, who gives it, what it covers. kind: black, steel or white plate
window.CERTS = [
  { kind: 'k', by: ['Red Hat', 'Red Hat'], name: 'Red Hat Certified OpenShift Administrator', text: ['Setting up and managing OpenShift, Red Hat’s platform for running containers.', 'إعداد منصة OpenShift وإدارتها، وهي منصة Red Hat لتشغيل الحاويات.'] },
  { kind: 'k', by: ['Red Hat', 'Red Hat'], name: 'Red Hat Certified Engineer', short: 'RHCE', text: ['Managing many Linux systems at once with Ansible.', 'إدارة أنظمة Linux عديدة معًا باستخدام Ansible.'] },
  { kind: 'k', by: ['Red Hat', 'Red Hat'], name: 'Red Hat Certified System Administrator', short: 'RHCSA', text: ['Core administration of Red Hat Enterprise Linux.', 'الإدارة الأساسية لنظام Red Hat Enterprise Linux.'] },
  { kind: 's', by: ['Amazon Web Services', 'Amazon Web Services'], name: 'AWS Certified Cloud Practitioner', short: 'CCP', text: ['How AWS services, security and pricing work.', 'كيف تعمل خدمات AWS وأمانها وتسعيرها.'] },
  { kind: 's', by: ['Oracle', 'Oracle'], name: 'Oracle Cloud Infrastructure 2024 Certified Foundations Associate', text: ['The core services of Oracle Cloud.', 'الخدمات الأساسية في Oracle Cloud.'] },
  { kind: 'w', by: ['Digital Egypt Pioneers Initiative (DEPI)', 'مبادرة رواد مصر الرقمية (DEPI)'], name: 'DevOps Engineer Program', text: ['Six months of training in Cairo, April to October 2024.', 'ستة أشهر من التدريب في القاهرة، من أبريل إلى أكتوبر 2024.'] }
];
window.PATH = [
  { year: '2025', when: ['June 2025', 'يونيو 2025'], what: ['Bachelor’s degree in computer science', 'بكالوريوس علوم الحاسب'], where: ['Helwan University, Faculty of Computers and AI', 'جامعة حلوان، كلية الحاسبات والذكاء الاصطناعي'], more: ['Grade: Very Good, GPA 3.3', 'التقدير: جيد جدًا، المعدل 3.3'] },
  { year: '2024', when: ['April to October 2024', 'أبريل إلى أكتوبر 2024'], what: ['DevOps trainee', 'متدرّب DevOps'], where: ['Digital Egypt Pioneers Initiative (DEPI), Cairo', 'مبادرة رواد مصر الرقمية (DEPI)، القاهرة'], more: ['Designed and deployed the AWS network above', 'صمّمت ونشرت شبكة AWS المعروضة أعلاه'] }
];
window.FACTS = [
  [['Arabic', 'العربية'], ['Native or bilingual', 'اللغة الأم']], [['English', 'الإنجليزية'], ['Full professional, PTE Academic score 75', 'إتقان مهني كامل، نتيجة PTE Academic‏: 75']], [['Relocation', 'الانتقال'], ['Open to it, including abroad', 'مستعد للانتقال، حتى خارج البلاد']], [['Driving', 'القيادة'], ['Valid driver’s license', 'رخصة قيادة سارية']]
];
window.CVSKILLS = [
  [['Cloud platforms', 'المنصات السحابية'], ['AWS (EC2, VPC, security groups), Oracle Cloud', 'AWS (EC2, VPC, security groups), Oracle Cloud']], [['Automation and CI/CD', 'الأتمتة وCI/CD'], ['Ansible, Jenkins', 'Ansible, Jenkins']], [['Containers and orchestration', 'الحاويات وإدارتها'], ['Docker, Podman, OpenShift administration, Kubernetes', 'Docker, Podman, OpenShift, Kubernetes']], [['Version control', 'إدارة الإصدارات'], ['Git, GitHub', 'Git, GitHub']], [['Operating systems', 'أنظمة التشغيل'], ['Red Hat Linux, Ubuntu', 'Red Hat Linux, Ubuntu']], [['Working with people', 'المهارات الشخصية'], ['Teamwork, communication, problem-solving, critical thinking, learning agility', 'العمل الجماعي والتواصل وحل المشكلات والتفكير النقدي وسرعة التعلّم']]
];
window.CVJOB = [
  ['Designed and deployed an AWS setup of several EC2 machines: a jump server that also hosts NGINX, a Jenkins server for the CI/CD pipeline, and a Docker host for containerized applications.', 'صمّمت ونشرت بنية على AWS من عدة أجهزة EC2: خادم عبور يستضيف NGINX أيضًا، وخادم Jenkins لخط CI/CD، ومضيف Docker للتطبيقات داخل الحاويات.'],
  ['Configured a custom VPC, security groups and networking for secure communication.', 'أعددت شبكة VPC مخصّصة ومجموعات أمان وشبكة تضمن اتصالًا آمنًا.'],
  ['Automated the setup of each machine with Ansible playbooks: Docker installation, Jenkins configuration and NGINX setup.', 'أتمتُّ إعداد كل جهاز بملفات Ansible: تثبيت Docker وضبط Jenkins وإعداد NGINX.'],
  ['Set up SSH access through the jump server to secure the private machines.', 'أعددت الوصول عبر SSH من خلال خادم العبور لتأمين الأجهزة الخاصة.']
];
