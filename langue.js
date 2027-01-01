/* Français et anglais. Le site est écrit en français ; en anglais, chaque texte affiché passe par ce dictionnaire. Ce que la personne écrit n'est jamais traduit. */
(() => {
  let l = null; try { l = JSON.parse(localStorage.getItem('org-lang')); } catch {}
  const LANG = window.LANG = l === 'en' || l === 'fr' ? l : /^fr/i.test(navigator.language || '') ? 'fr' : 'en';
  document.documentElement.lang = LANG; window.LOC = LANG === 'en' ? 'en-GB' : 'fr-FR'; window.TX = s => s; if (LANG === 'fr') return;
  const D = {}; const add = t => t.trim().split('\n').forEach(x => { const i = x.indexOf('|'); if (i > 0) D[x.slice(0, i).trim()] = x.slice(i + 1).trim(); });
  add(`
Mon organisation|My organiser
Se connecter|Connect
Bonjour|Hello
Bonsoir|Good evening
Je charge tes tâches…|Loading your tasks…
Organise ta vie, simplement|Organise your life, simply
Tes tâches, tes cours et tes examens au même endroit. C'est gratuit et sans inscription.|Your tasks, classes and exams in one place. It's free, and there is no sign-up.
Comment tu t'appelles ?|What's your name?
Ton personnage|Your character
Femme|Woman
Homme|Man
Je préfère ne pas préciser|I'd rather not say
Entrer|Enter
Assistant|Assistant
Nouveau|New
Fermer|Close
Envoyer|Send
Arrêter|Stop
Ajouter|Add
Annuler|Undo
Nom|Name
Domaine|Area
Date limite|Due date
Heure|Time
Alarme|Alarm
Étapes, une par ligne|Steps, one per line
Répéter|Repeat
Jamais|Never
Chaque jour|Every day
Chaque semaine|Every week
Chaque mois|Every month
chaque jour|every day
chaque semaine|every week
chaque mois|every month
Lien du fichier|File link
Note|Note
Fichier|File
Enregistrer|Save
Supprimer la tâche|Delete task
Étape|Step
Début|Start
Fin|End
Heure de l'alarme|Alarm time
Durée en minutes|Length in minutes
Qui s'en occupe|Who does it
Supprimer l'étape|Delete step
Nouveau domaine|New area
Où le ranger|Where to put it
Ma vie|My life
Travail|Work
Créer|Create
Mon objectif|My goal
Je le suis avec|I track it with
Un nombre à atteindre|A number to reach
Des étapes à cocher|Steps to tick
Combien|How many
De quoi|Of what
Pour quand (facultatif)|By when (optional)
Supprimer|Delete
Lien (facultatif)|Link (optional)
Combien en tout|How many in total
J'ai plusieurs parties|It has several parts
Une par ligne, avec le nombre de leçons|One per line, with the number of lessons
Je veux finir le (facultatif)|I want to finish by (optional)
Rappel|Reminder
J'ai vu|Got it
Mes rappels|My reminders
Menu|Menu
Visite guidée|Guided tour
Panda|Panda
Gourmand et très zen.|Always hungry and very zen.
Masqué. Tu peux le remettre quand tu veux, depuis ici ou depuis le Menu.|Hidden. You can bring it back any time, from here or from the Menu.
« Pour commencer » est de retour.|“Getting started” is back.
Remettre « Pour commencer »|Bring back “Getting started”
La liste que tu as masquée|The list you hid
Afficher ma liste|Show my list
Ta liste est cachée. Le bouton « Afficher ma liste » la fait revenir.|Your list is hidden. The “Show my list” button brings it back.
Copie tes devoirs depuis CELENE, je retrouve les dates.|Copy your homework from your university's Moodle site, I find the dates.
Ouvre tes événements à venir|Open your upcoming events (Moodle calendar)
Sélectionne toute la page et copie-la.|Select the whole page and copy it.
Colle-la ici, puis clique sur « Trouver mes devoirs ».|Paste it here, then click “Find my homework”.
Texte copié de CELENE|Text copied from Moodle
Colle ici|Paste here
Trouver mes devoirs|Find my homework
Le texte est lu sur ton appareil.|The text is read on your device.
Il n'est envoyé nulle part.|It is not sent anywhere.
J'ai un lien de calendrier|I have a calendar link
Certaines universités donnent un lien pour l'emploi du temps ou les devoirs.|Some universities give a link for the timetable or homework.
Je le relis tout seul quand tu ouvres le site.|I check it again by myself when you open the site.
Cette page CELENE est vide, mais elle oublie parfois des devoirs.|This page is empty, but it sometimes misses homework.
Regarde aussi dans chaque cours.|Check each course too.
Je ne trouve pas de devoir avec une date.|I can't find homework with a date.
Copie toute la page « Événements à venir ».|Copy the whole “Upcoming events” page.
Tu as déjà tous ces devoirs.|You already have all of these.
Coller mes devoirs|Paste my homework
Un message, une liste ou une page de CELENE|A message, a list or a page from your university site
Mes devoirs|My homework
Colle un message, une liste ou une page de CELENE.|Paste a message, a list or a page from your university site.
Je trouve les travaux et les dates.|I find the work and the dates.
Texte avec tes devoirs|Text with your homework
Je ne trouve pas de date.|I can't find a date.
Écris par exemple « Rapport pour vendredi ».|For example, write “Report for Friday”.
Décoche ce que tu ne veux pas.|Untick what you don't want.
Tu as déjà tous ces devoirs dans ta liste.|You already have all of these in your list.
Rien de nouveau à rendre.|Nothing new to hand in.
Ignorer ce cours|Ignore this course
Tout remettre|Bring them all back
Coller un autre texte|Paste another text
À faire maintenant|Do this now
Pour bien démarrer|To get started
Qu'est-ce que tu as à faire ?|What do you have to do?
Colle tes devoirs d'un coup, ou écris ta première tâche.|Paste all your homework at once, or write your first task.
C'est pour aujourd'hui|It's for today
C'est pour demain|It's for tomorrow
C'est fait|Done
Prochaines dates|Next dates
Découvrir le site|Discover the site
Sur ordinateur : le bouton magique|On a computer: the magic button
Affiche la barre des favoris avec Ctrl + Maj + B.|Show the bookmarks bar with Ctrl + Shift + B.
Glisse ce bouton dans la barre :|Drag this button into the bar:
Mes devoirs CELENE|My homework
Ouvre CELENE|Open your Moodle site
, connecte-toi, puis clique sur ce favori.|, sign in, then click this bookmark.
Il regarde les devoirs de tous tes cours et laisse de côté ce que tu as déjà remis.|It checks the homework of all your courses and leaves out what you already handed in.
Il ne fait que lire, et ton mot de passe reste dans CELENE.|It only reads, and your password stays on your university site.
Sur téléphone : copier et coller|On a phone: copy and paste
Dans un cours CELENE, copie la page des devoirs, puis colle-la ici.|In a course on your university site, copy the assignments page, then paste it here.
Ne clique pas ici : glisse ce bouton dans ta barre de favoris, puis utilise-le sur CELENE.|Don't click here: drag this button to your bookmarks bar, then use it on your university site.
Rien d'urgent aujourd'hui.|Nothing urgent today.
Téléphone et ordinateur|Phone and computer
Retrouver mes tâches partout|Get my tasks everywhere
C'est relié|Linked
Retrouve tes tâches sur ton téléphone|Get your tasks on your phone
Tes tâches se mettent à jour toutes seules sur tes appareils reliés.|Your tasks update by themselves on your linked devices.
Retrouve les mêmes tâches sur tous tes appareils. Gratuit, sans compte ni mot de passe.|Get the same tasks on all your devices. Free, with no account and no password.
Relier un autre appareil|Link another device
Relier mes appareils|Link my devices
Délier cet appareil|Unlink this device
Effacer la copie en ligne|Delete the online copy
Dans les deux cas, tes tâches restent sur tes appareils.|Either way, your tasks stay on your devices.
La copie en ligne a été effacée. Tes tâches restent sur cet appareil.|The online copy was deleted. Your tasks stay on this device.
Pas de connexion au serveur. Réessaie dans un moment.|Can't reach the server. Try again in a moment.
Ta liste est trop grande pour être synchronisée. Supprime les vieilles tâches terminées.|Your list is too big to sync. Delete old finished tasks.
Ce lien ne marche plus. Crée un nouveau lien sur l'autre appareil.|This link no longer works. Create a new link on the other device.
Ce lien n'est pas complet. Copie-le à nouveau.|This link is incomplete. Copy it again.
Tes tâches restent ici.|Your tasks stay here.
Je prépare ton lien…|Preparing your link…
Prends ton téléphone et ouvre l'appareil photo.|Take your phone and open the camera.
Vise ce carré, puis touche le lien qui apparaît.|Point it at this square, then tap the link that appears.
Sur le téléphone, touche « Relier cet appareil ».|On the phone, tap “Link this device”.
QR code pour relier un appareil|QR code to link a device
Tu es déjà sur ton téléphone ? Copie le lien et ouvre-le sur l'ordinateur.|Already on your phone? Copy the link and open it on your computer.
Copier le lien|Copy the link
Garde ce lien pour toi.|Keep this link to yourself.
La personne qui l'a peut lire et changer tes tâches.|Anyone who has it can read and change your tasks.
Cet appareil est déjà relié.|This device is already linked.
Ouvre ce lien sur ton autre appareil.|Open this link on your other device.
D'accord|OK
Tes tâches vont arriver ici. Ensuite, chaque changement apparaîtra des deux côtés.|Your tasks will arrive here. After that, every change will show on both sides.
Les tâches de cet appareil et celles de l'autre seront réunies. Ensuite, chaque changement apparaîtra des deux côtés.|The tasks on this device and the other one will be combined. After that, every change will show on both sides.
Continue seulement si ce lien vient de toi.|Only continue if this link comes from you.
Relier cet appareil|Link this device
Je relie…|Linking…
C'est relié. Tes tâches sont les mêmes sur tes appareils.|Linked. Your tasks are the same on your devices.
Tout est à jour.|Everything is up to date.
Lien copié. Envoie-le seulement à toi-même.|Link copied. Only send it to yourself.
La copie est bloquée ici. Utilise le carré à scanner.|Copying is blocked here. Use the square to scan.
Cet appareil est délié. Tes tâches restent ici.|This device is unlinked. Your tasks stay here.
La copie en ligne est effacée. Tes tâches restent ici.|The online copy is deleted. Your tasks stay here.
Tes tâches sont dans ce navigateur. Garde une copie de temps en temps, surtout de tes photos.|Your tasks are in this browser. Keep a copy from time to time, especially of your photos.
Travail de groupe|Group work
Binôme, trinôme : partager un projet|Pair or team: share a project
Mes groupes|My groups
Groupe fermé|Group closed
Répartissez le travail, et voyez où chacun en est.|Share the work and see where everyone is.
Tes tâches personnelles restent privées.|Your personal tasks stay private.
Nom du nouveau groupe|Name of the new group
Nouveau groupe|New group
Trinôme robotique|Robotics team
Créer le groupe|Create the group
Je crée…|Creating…
Ton groupe existe déjà ?|Does your group already exist?
Demande le lien à la personne qui l'a créé.|Ask the person who created it for the link.
Mon groupe|My group
Ce groupe a été fermé.|This group has been closed.
Retirer de ma liste|Remove from my list
Inviter|Invite
Rien encore|Nothing yet
Invite ton groupe : chaque personne verra les mêmes projets.|Invite your group: everyone will see the same projects.
Nouveau projet|New project
Mes autres groupes|My other groups
Réglages du groupe|Group settings
Nom du groupe|Group name
Renommer|Rename
Retirer de la liste|Remove from the list
Quitter ce groupe|Leave this group
Créer un autre groupe|Create another group
Terminé. Bravo à vous !|Finished. Well done, all of you!
Projet terminé|Project finished
À attribuer|Unassigned
Partager le travail|Share out the work
Fichier commun|Shared file
Le travail est partagé. Vous pouvez changer chaque nom.|The work is shared out. You can change each name.
Modifier le projet|Edit the project
Nom du projet|Project name
À rendre le|Due on
Lien du fichier commun|Link to the shared file
Supprimer des étapes|Delete steps
Supprimer le projet|Delete the project
Le lien du fichier doit commencer par https://|The file link must start with https://
Projet modifié.|Project updated.
Projet créé. Ton groupe va le voir.|Project created. Your group will see it.
Inviter dans le groupe|Invite to the group
Envoie ce lien à ton groupe, sur WhatsApp ou par mail.|Send this link to your group, on WhatsApp or by email.
Chaque personne ouvre le lien et touche « Rejoindre ».|Each person opens the link and taps “Join”.
Envoyer le lien|Send the link
Vous êtes au même endroit ? Scannez ce carré avec l'appareil photo.|Are you in the same place? Scan this square with the camera.
Toute personne qui a ce lien peut voir et changer les projets du groupe.|Anyone who has this link can see and change the group's projects.
Elle ne voit pas tes tâches personnelles.|They can't see your personal tasks.
On t'invite dans un groupe de travail.|You're invited to a work group.
Dis d'abord comment tu t'appelles.|First, tell us your name.
Invitation|Invitation
Le groupe verra ton prénom, ton personnage et les projets communs.|The group will see your first name, your character and the shared projects.
Rejoindre|Join
Je rejoins…|Joining…
Ce groupe n'existe plus. Demande un nouveau lien.|This group no longer exists. Ask for a new link.
Bienvenue dans le groupe. Choisis tes étapes.|Welcome to the group. Choose your steps.
Quitter le groupe|Leave the group
Quitter|Leave
Ce groupe disparaît de ta liste.|This group will disappear from your list.
Il ne reste que toi : les projets de ce groupe seront effacés pour toujours.|You are the last one: this group's projects will be deleted forever.
Les projets disparaissent chez toi. Les autres personnes gardent tout.|The projects disappear for you. The others keep everything.
Tu as quitté le groupe.|You left the group.
Retiré de la liste. Le lien du groupe marche encore pour cette personne.|Removed from the list. The group link still works for this person.
Lien copié. Envoie-le à ton groupe.|Link copied. Send it to your group.
Rejoins notre groupe de travail|Join our work group
Nom changé pour tout le groupe.|Name changed for the whole group.
Projet supprimé pour tout le groupe.|Project deleted for the whole group.
Projet terminé. Bravo à vous !|Project finished. Well done, all of you!
Voir le projet du groupe|See the group project
Les groupes ne marchent pas dans ce navigateur.|Groups don't work in this browser.
L'enregistrement a échoué.|Saving failed.
Ta liste est de retour.|Your list is back.
Devoirs CELENE|University homework
Lien refusé. Copie-le à nouveau.|Link refused. Copy it again.
Pas de réponse, je réessaie bientôt.|No answer, I'll try again soon.
Retirer|Remove
Lien retiré.|Link removed.
Je relis tout seul quand tu ouvres le site.|I check again by myself when you open the site.
Colle ton lien une seule fois : tes devoirs à rendre arrivent ici tout seuls. Pas de mot de passe à donner.|Paste your link once: your homework arrives here by itself. No password needed.
Lien du calendrier|Calendar link
Relier|Link
Où trouver le lien ?|Where do I find the link?
Ouvre cette page de CELENE|Open your university site (Moodle, for example)
et connecte-toi.|and sign in.
Choisis « Tous les événements », puis « Récents et 60 prochains jours ».|In the calendar export page, choose “All events”, then “Recent and next 60 days”.
Clique sur « Obtenir l'URL du calendrier », puis copie le lien.|Click “Get calendar URL”, then copy the link.
Reviens ici, colle-le et clique sur « Relier ».|Come back here, paste it and click “Link”.
Pour l'ENT, c'est pareil avec le lien d'export de ton emploi du temps.|For your timetable, do the same with its export link.
Ça marche aussi avec les sites Moodle des autres universités.|It works with any university's Moodle site.
Ce lien est personnel : il reste sur cet appareil.|This link is personal: it stays on this device.
Le serveur du site s'en sert pour lire le calendrier, sans le garder.|The site's server uses it to read the calendar, without keeping it.
Ou importer un fichier .ics|Or import an .ics file
Ce lien est déjà relié.|This link is already added.
Ce n'est pas un lien de calendrier que je sais lire.|This is not a calendar link I can read.
Le site a refusé ce lien. Copie-le à nouveau en entier.|The site refused this link. Copy the whole link again.
Le site ne répond pas. Réessaie dans un moment.|The site is not answering. Try again in a moment.
C'est relié !|It's linked!
Rien de nouveau à rendre pour le moment.|Nothing new to hand in for now.
C'est relié, mais le calendrier est vide pour le moment.|It's linked, but the calendar is empty for now.
Rien de nouveau à rendre dans ce fichier.|Nothing new to hand in in this file.
Tout ajouter|Add all
Voir et ajouter à ma liste|See and add to my list
devoirs trouvés sur CELENE|assignments found
devoir trouvé sur CELENE|assignment found
Pop, mon compagnon|Pop, my companion
Renard|Fox
Fantôme|Ghost
Malin et un peu taquin.|Clever and a little cheeky.
Calme et câlin.|Calm and cuddly.
Doux et toujours pressé.|Sweet and always in a hurry.
Timide mais drôle.|Shy but funny.
Précis et bavard.|Precise and chatty.
Pop te montre tout, comme dans un jeu|Pop shows you everything, like in a game
Laisser Pop venir me voir|Let Pop come and see me
Dire à Pop de rester dans son coin|Tell Pop to stay in its corner
Pop, mon assistant|Pop, my assistant
Pop viendra te voir de temps en temps.|Pop will come and see you from time to time.
Pop restera dans son coin. Tu peux toujours l'appeler.|Pop will stay in its corner. You can still call it.
Comment ça marche ?|How does it work?
Touche le bouton + et écris comme tu parles : « Demain 14 h, appeler Sara ». La date se remplit seule.|Tap + and write the way you talk: “Tomorrow 2pm, call Sara”. The date fills itself in.
Aujourd'hui|Today
Le site choisit quoi faire selon tes dates et ton temps libre. Ce qui est en retard est en rouge. « Demain » reporte une tâche.|The site picks what to do from your dates and free time. Late things are in red. “Tomorrow” postpones a task.
Ma vie et Travail|My life and Work
Toutes tes tâches, rangées par domaine : maison, santé, papiers, études, stage.|All your tasks by area: home, health, paperwork, studies, internship.
Ouvrir une tâche|Open a task
Tu y trouves ses étapes, un chrono et des sons pour te concentrer.|You'll find its steps, a timer and sounds to help you focus.
Préparer un examen|Prepare an exam
Donne la date et les chapitres : tu reçois un plan de révision jour par jour.|Give the date and the chapters: you get a day-by-day revision plan.
Mes objectifs|My goals
Écris ce que tu veux atteindre et suis ton avancement.|Write what you want to reach and follow your progress.
Mes formations|My courses
Suis un cours, un livre ou une langue, et regarde ton évolution semaine après semaine.|Follow a course, a book or a language, and watch your progress week after week.
Tableau de vision|Vision board
Tes photos, tes phrases et tes objectifs de l'année. Il est aussi accroché au mur de ta chambre.|Your photos, words and goals for the year. It also hangs on your bedroom wall.
Calendrier|Calendar
Dans « Planning », touche un jour pour voir tes cours, tes examens et tes tâches.|In “Planning”, tap a day to see your classes, exams and tasks.
Rappels|Reminders
Le site te prévient avant chaque examen. Dans le menu, inscris-toi pour recevoir aussi un mail.|The site warns you before each exam. Sign up in the menu to get an email too.
La chambre|The bedroom
Chaque objet ouvre un domaine : le bureau pour le travail, la guitare pour les loisirs. Touche ton nom pour changer d'habits.|Each object opens an area: the desk for work, the guitar for hobbies. Tap your name to change clothes.
Tes données|Your data
Elles restent sur ton appareil. Garde une copie depuis le menu.|It stays on your device. Keep a copy from the menu.
J'ai compris|Got it
Matière|Subject
Date de l'examen|Exam date
Chapitres, un par ligne|Chapters, one per line
Temps par jour|Time per day
Dimanche libre|Sundays off
Créer mon plan|Create my plan
Commencer|Start
Dans 10 minutes|In 10 minutes
Caresser le chat|Pet the cat
Caresser ton animal|Pet your animal
Changer de saison|Change season
Espaces|Sections
Ton message|Your message
Écris ici|Write here
Ajouter une tâche ou un rappel|Add a task or a reminder
Demain 14 h, appeler Sara|Tomorrow 2pm, call Sara
Relire le chapitre 1, 45 min|Reread chapter 1, 45 min
Le lien commence par https://|The link starts with https://
Moi|Me
Association|Club
Trouver un stage|Find an internship
candidatures|applications
Anglais B2|Spanish B2
leçons|lessons
Grammaire, 12|Grammar, 12
Statistiques|Statistics
Chapitre 1, 45 min|Chapter 1, 45 min
Études|Studies
Stage et emploi|Internship and jobs
Projets pro|Work projects
Santé et sport|Health and sport
Maison|Home
Papiers|Paperwork
Papiers et argent|Paperwork and money
Loisirs|Hobbies
Sport|Sport
Choisir la voix|Choose the voice
Reportée à demain, la date aussi.|Moved to tomorrow, due date included.
Reportée à demain.|Moved to tomorrow.
Étape terminée.|Step done.
Demain|Tomorrow
hier|yesterday
demain|tomorrow
aujourd'hui|today
Tout|All
En retard|Late
Rien en retard.|Nothing late.
Dans les 7 jours|Next 7 days
Rien de prévu.|Nothing planned.
Plus tard|Later
Rien pour plus tard.|Nothing for later.
Terminé|Done
Rien pour le moment.|Nothing yet.
Rien pour le moment|Nothing yet
Ouvrir|Open
Rien à faire ici.|Nothing to do here.
Ajouter une tâche|Add a task
Sans date|No date
Sans date limite|No deadline
Bravo|Well done
Une seule étape|Just one step
Tout est terminé.|All done.
Pause|Pause
Reprendre|Resume
C'est fait|Done
Étapes|Steps
Nouvelle étape|New step
Refaire le plan|Redo the plan
Modifier|Edit
Dans ton Google Agenda|In your Google Calendar
Alarme sur mon téléphone|Alarm on my phone
Sons|Sounds
Musique|Music
Café|Café
Volume|Volume
Planning|Planning
Planning de la tâche|Task timeline
Répartir jusqu'à la date|Spread until the date
Glisse une barre pour la déplacer, tire son bord droit pour l'allonger.|Drag a bar to move it, pull its right edge to make it longer.
Le trait rouge est la date limite.|The red line is the due date.
Ouvrir le fichier|Open the file
Tout ce qui arrive|Everything coming up
Les cinq prochaines semaines. La partie foncée montre ton avancement.|The next five weeks. The dark part shows your progress.
Mes cours|My classes
Voir ma liste|See my list
Rien de prévu aujourd'hui.|Nothing planned today.
Tout est fait. Profite de ta journée.|All done. Enjoy your day.
Tout à demain|All to tomorrow
Mon temps libre aujourd'hui|My free time today
Rappels par mail|Email reminders
Ma journée|My day
Aucun cours ni alarme.|No classes or alarms.
Me prévenir 15 minutes avant chaque cours|Warn me 15 minutes before each class
Écouter mon programme|Listen to my day
Tester l'alarme|Test the alarm
Couper la voix|Turn voice off
Activer la voix|Turn voice on
Importer un .ics|Import an .ics
Mes comptes|My accounts
Gmail, Google Agenda, CELENE et l'ENT, pour connaître tes devoirs, tes examens et tes occupations.|Gmail, Google Calendar and your university calendars, to know your homework, exams and plans.
Ouvrir mes comptes|Open my accounts
Préparer l'examen|Prepare the exam
Ignorer|Ignore
Voir le mail|See the email
Ouvrir la page|Open the page
Agenda|Calendar
Ce que tu apprends, et ton évolution.|What you're learning, and your progress.
Mon tableau de vision|My vision board
L'année dont tu rêves, sous tes yeux.|The year you dream of, before your eyes.
Je lis tes comptes seulement quand tu les connectes. Tu choisis ce que tu gardes.|I only read your accounts when you connect them. You choose what to keep.
Touche un jour pour voir ce que tu as à faire.|Tap a day to see what you have to do.
Nouvelle tâche|New task
Créer un domaine|Create an area
Rien en cours ici.|Nothing in progress here.
Supprimer ce domaine|Delete this area
Objectifs|Goals
Affichage|View
Avancement|Progress
Ce domaine n'existe plus.|This area no longer exists.
Femme, cheveux noirs|Woman, black hair
Femme, cheveux châtains|Woman, brown hair
Femme, cheveux bouclés|Woman, curly hair
Femme, cheveux noirs lisses|Woman, straight black hair
Homme, chemise grise|Man, grey shirt
Homme, cheveux châtains|Man, brown hair
Homme, cheveux courts|Man, short hair
Homme, cheveux relevés|Man, styled hair
Personnage|Character
Style de la chambre|Bedroom style
Rose|Pink
Bleu et gris|Blue and grey
Bois et beige|Wood and beige
Animal|Pet
Chat|Cat
Chien|Dog
Lapin|Rabbit
Robot|Robot
Aucun|None
Comme au départ|Original
Noir|Black
Blanc|White
Framboise|Raspberry
Bordeaux|Burgundy
Beige|Beige
Vert|Green
Marine|Navy
Bleu ciel|Sky blue
Lilas|Lilac
Moutarde|Mustard
Jean foncé|Dark denim
Jean clair|Light denim
Marron|Brown
Gris|Grey
Kaki|Khaki
Courtes|Short
Longues|Long
Jambes couvertes|Covered legs
Naturel|Natural
Rose nude|Nude pink
Rose vif|Bright pink
Rouge|Red
Corail|Coral
Sans|None
Pêche|Peach
Baie|Berry
Doré|Gold
Violet|Purple
Bleu|Blue
Gris fumé|Smoky grey
Avec|Yes
Noisette|Hazel
Marron foncé|Dark brown
Simple|Simple
Chic|Smart
Douceur|Soft
Bureau|Office
Couvert|Covered
Soirée|Evening
Habits|Clothes
M'habiller|Dress up
Maquillage|Make-up
Chambre|Bedroom
Mon personnage|My character
C'est bon|Done
Que changer|What to change
Ton nom|Your name
Tenues prêtes|Ready outfits
Haut|Top
Manches|Sleeves
Bas|Bottom
Jambes|Legs
Lèvres|Lips
Paupières|Eyelids
Trait de liner|Eyeliner
Joues|Cheeks
Couleur des yeux|Eye colour
Tout est fait. Bravo à nous !|All done. Well done us!
Emploi du temps de l'ENT|University timetable
Mon agenda personnel|My personal calendar
Sans titre|Untitled
En ligne|Online
La connexion à Google n'est pas encore activée sur ce site.|Google is not enabled on this site yet.
Je lis…|Reading…
Google Agenda|Google Calendar
Ton emploi du temps de l'ENT, tes rendez-vous et tes autres agendas.|Your timetable, appointments and other calendars.
Mettre à jour|Update
Connecter|Connect
En test : seules les personnes invitées peuvent connecter Google pour le moment.|Being tested: only invited people can connect Google for now.
Je lis le début de tes mails récents et je trouve ce que tu dois faire.|I read the start of your recent emails and find what you have to do.
Chercher dans mes mails|Search my emails
CELENE et ENT|University calendars
Ils passent par Google Agenda : tu ajoutes leur lien une seule fois, puis tout se met à jour. Aucun mot de passe à donner ici.|They go through Google Calendar: add their link once and everything stays up to date. No password needed here.
Dans CELENE, ouvre le calendrier, puis « Exporter le calendrier ».|In your university site (Moodle, for example), open the calendar, then “Export calendar”.
Choisis tous les événements, puis « Obtenir l'URL du calendrier » et copie le lien.|Choose all events, then “Get calendar URL” and copy the link.
Dans Google Agenda sur ordinateur : « Autres agendas », « À partir de l'URL », colle le lien.|In Google Calendar on a computer: “Other calendars”, “From URL”, paste the link.
Fais pareil avec le lien de ton emploi du temps, puis mets Google Agenda à jour ici.|Do the same with your timetable link, then update Google Calendar here.
Ces liens sont personnels : ne les donne à personne.|These links are personal: never share them.
Importer un fichier .ics|Import an .ics file
Mes données|My data
Tout reste dans ce navigateur, sur cet appareil. Garde une copie de temps en temps, ou pour passer sur un autre appareil.|Everything stays in this browser, on this device. Keep a copy from time to time, or to move to another device.
Enregistrer une copie|Save a copy
Reprendre une copie|Restore a copy
Trouvé pour toi|Found for you
Rien à trier pour le moment.|Nothing to sort for now.
S'entraîner sur un ancien sujet|Practise on a past paper
Révision générale|Full revision
L'examen est aujourd'hui ou déjà passé.|The exam is today or already past.
Nouveau plan prêt.|New plan ready.
Écris tes chapitres et la date : le plan apparaît ici.|Write your chapters and the date: the plan appears here.
La date doit être après aujourd'hui.|The date must be after today.
à l'instant|just now
Mon organisation : essai|My organiser: trial
Par quoi je commence ?|Where do I start?
Organise ma semaine|Organise my week
J'ai trop de choses à faire|I have too much to do
Prépare mon examen|Prepare my exam
Qu'est-ce qui est en retard ?|What is late?
Je connais tes tâches et tes cours. Choisis une question ci-dessous. Rien ne change sans ton clic.|I know your tasks and classes. Pick a question below. Nothing changes without your click.
Fait|Done
fait|done
Plus possible|No longer possible
Accepter|Accept
Tout accepter|Accept all
Écouter|Listen
Remplis la date et tes chapitres, je construis ton plan de révision.|Fill in the date and your chapters, and I'll build your revision plan.
Voici une proposition pour les 7 prochains jours. Je mets plus de travail les jours où tu as moins de cours.|Here is a suggestion for the next 7 days. I put more work on days with fewer classes.
Rien à placer cette semaine. Profite !|Nothing to place this week. Enjoy!
Rien n'est en retard.|Nothing is late.
Rien ne t'attend aujourd'hui. Repose-toi.|Nothing is waiting for you today. Get some rest.
Aucun cours prévu.|No classes planned.
Le reste peut attendre demain.|The rest can wait until tomorrow.
Respire. Aujourd'hui, garde seulement :|Breathe. Today, only keep:
En retard :|Late:
Aujourd'hui :|Today:
Demain :|Tomorrow:
Tout est fait pour aujourd'hui. Profite de ta journée.|Everything is done for today. Enjoy your day.
Changement fait.|Change made.
Date dépassée|Past its date
Objectif atteint, bravo !|Goal reached, well done!
Enlever 1|Remove 1
Une autre idée ?|Another idea?
Quel est ton premier objectif ?|What's your first goal?
Choisis une idée, ou écris la tienne.|Pick an idea, or write your own.
Mon idée|My idea
Valider mon semestre|Pass my semester
Lire plus|Read more
Faire du sport|Exercise
Mettre de l'argent de côté|Save money
livres|books
séances|sessions
euros|euros
Faire mes fiches|Make my revision cards
Rendre tous mes devoirs|Hand in all my homework
Réviser les examens|Revise for the exams
Modifier l'objectif|Edit goal
Nouvel objectif|New goal
Enregistré.|Saved.
Objectif créé.|Goal created.
Objectif supprimé.|Goal deleted.
Objectif supprimé|Goal deleted
J'avance|My progress
Voir|See
Rubrique|Section
Formations|Courses
Ce que tu veux atteindre, pas à pas.|What you want to reach, step by step.
Formation terminée, bravo !|Course finished, well done!
Rien de nouveau cette semaine|Nothing new this week
Continuer|Continue
Coche tes leçons ici en attendant la liaison avec Robotics Atlas.|Tick your lessons here until Robotics Atlas is linked.
Ajouter une formation|Add a course
Quelle formation suis-tu ?|What are you learning?
Un cours en ligne, un livre, une langue, le permis. Tu vois ton évolution semaine après semaine.|An online course, a book, a language, driving lessons. See your progress week after week.
Ma formation|My course
Modifier la formation|Edit course
Nouvelle formation|New course
Formation ajoutée.|Course added.
Formation supprimée.|Course deleted.
Robotics Atlas ajouté : 23 cours, 205 leçons.|Robotics Atlas added: 23 courses, 205 lessons.
Les fondations|Foundations
Python pour la robotique|Python for robotics
Électronique et Arduino|Electronics and Arduino
Les maths de la robotique|The maths of robotics
Maths et mouvement, pas à pas|Maths and motion, step by step
Modélisation d'un robot, cours complet|Robot modelling, full course
Singularités et jacobienne|Singularities and the Jacobian
Dynamique, actionneurs et commande|Dynamics, actuators and control
Perception, planification et IA|Perception, planning and AI
Les robots dans le monde réel|Robots in the real world
Coder un bras robot en Python|Code a robot arm in Python
Robotique avancée (Master)|Advanced robotics (Master)
ROS 2 depuis zéro|ROS 2 from zero
Robots mobiles à roues, partie 1|Wheeled mobile robots, part 1
Robots mobiles à roues, partie 2|Wheeled mobile robots, part 2
Téléopération, cobotique, architectures, sécurité|Teleoperation, cobots, architectures, safety
Fusion de données et filtre de Kalman|Sensor fusion and the Kalman filter
Transmissions mécaniques et préhenseurs|Mechanical transmissions and grippers
Robotique médicale|Medical robotics
Communication des robots|Robot communication
Automatismes industriels|Industrial automation
Réseaux industriels|Industrial networks
Espaces de travail, modes de déplacement et robots parallèles|Workspaces, motion modes and parallel robots
Année précédente|Previous year
Année suivante|Next year
Enregistrer en image|Save as a picture
Taille|Size
Avant|Earlier
Après|Later
Couleur|Colour
Enlever|Remove
Enlevé.|Removed.
Texte|Text
Un mot sur cette photo|A word about this photo
Ta phrase|Your words
Ajouter au tableau|Add to the board
Mes photos|My photos
Une phrase à moi|My own words
Mes objectifs, avec leur avancement en direct|My goals, with live progress
Des phrases qui donnent de la force|Words that give you strength
Tes photos restent sur ton appareil. Ton tableau est aussi accroché au mur de ta chambre.|Your photos stay on your device. Your board also hangs on your bedroom wall.
Un petit pas chaque jour|One small step every day
Je suis capable|I can do it
Cette année est la mienne|This is my year
Doucement mais sûrement|Slowly but surely
J'ose|I dare
La discipline est une forme d'amour|Discipline is a form of love
Certaines photos ne peuvent pas être lues. Essaie en JPG ou PNG.|Some photos can't be read. Try JPG or PNG.
Une photo ne peut pas être lue. Essaie en JPG ou PNG.|A photo can't be read. Try JPG or PNG.
Image enregistrée. Mets-la en fond d'écran sur ton téléphone.|Picture saved. Use it as your phone wallpaper.
Date de ton objectif|Your goal date
Mois précédent|Previous month
Mois suivant|Next month
Jours du mois|Days of the month
Lun|Mon
Mar|Tue
Mer|Wed
Jeu|Thu
Ven|Fri
Sam|Sat
Dim|Sun
Examen|Exam
À rendre ou à faire|Due or to do
Cours et rendez-vous|Classes and appointments
Travail prévu|Planned work
Objectif|Goal
Toute la journée|All day
Rien ce jour-là.|Nothing that day.
Jour J|Today
Me prévenir avant un examen|Warn me before an exam
La veille|The day before
Le jour même|On the day
Par mail, même quand le site est fermé|By email, even when the site is closed
Notifications sur cet appareil|Notifications on this device
Activées. Elles arrivent quand le site est ouvert, même dans un autre onglet.|On. They arrive while the site is open, even in another tab.
Bloquées. Autorise-les dans les réglages de ton navigateur pour ce site.|Blocked. Allow them for this site in your browser settings.
Ce navigateur ne les propose pas. Sur iPhone, ajoute d'abord le site à l'écran d'accueil.|This browser doesn't offer them. On iPhone, first add the site to the home screen.
Elles arrivent quand le site est ouvert, même dans un autre onglet.|They arrive while the site is open, even in another tab.
Activer|Turn on
Dans mon calendrier|In my calendar
Sans compte Google|Without a Google account
Mets tes dates dans le calendrier de ton téléphone : c'est lui qui te préviendra. Refais-le quand tu ajoutes un examen.|Put your dates in your phone's calendar: it will warn you. Do it again when you add an exam.
Ajouter à mon calendrier|Add to my calendar
Ajoute d'abord un examen ou une tâche avec une date.|First add an exam or a task with a date.
J'inscris…|Signing up…
Vérifie ton adresse mail.|Check your email address.
Trop de demandes. Réessaie demain.|Too many requests. Try again tomorrow.
L'inscription n'a pas marché. Réessaie dans un moment.|Sign-up didn't work. Try again in a moment.
Tu ne recevras plus de mail. Tes informations sont effacées du serveur.|You won't get any more emails. Your details are erased from the server.
Ça n'a pas marché. Réessaie dans un moment.|That didn't work. Try again in a moment.
Écris ton adresse pour recevoir un mail avant tes examens et tes dates.|Write your address to get an email before your exams and dates.
Ton adresse mail|Your email address
ton@mail.fr|you@mail.com
M'inscrire|Sign up
Le serveur garde ton adresse, le nom de tes examens et de tes tâches datées, et leurs dates. Rien d'autre.|The server keeps your address, the names of your exams and dated tasks, and their dates. Nothing else.
En savoir plus|Learn more
Tu recevras tes rappels à|You'll get your reminders at
, le matin vers 8 h.|, around 8 in the morning.
Arrêter et effacer|Stop and erase
Presque fini : ouvre le mail envoyé à|Almost done: open the email sent to
et clique sur « Confirmer ». Regarde aussi dans les spams.|and click “Confirm”. Check your spam folder too.
C'est confirmé|I've confirmed
Changer d'adresse|Change address
Google Agenda, Gmail, CELENE, mes données|Google Calendar, Gmail, my data
Connecter Google Agenda et Gmail|Connect Google Calendar and Gmail
Demander quoi faire, organiser ma semaine|Ask what to do, organise my week
Un plan de révision par chapitre|A revision plan by chapter
Ce que je veux atteindre|What I want to reach
Suivre mon évolution|Follow my progress
Mes rêves pour l'année|My dreams for the year
M'inscrire pour recevoir un mail|Sign up to get an email
Un message avant chaque examen|A message before each exam
Habits, maquillage, chambre, animal|Clothes, make-up, bedroom, pet
Ce que j'ai chaque jour|What I have each day
Montrer ma liste|Show my list
Voir la chambre en entier|See the whole bedroom
Cacher la liste sur l'accueil|Hide the list on the home page
Animer la chambre|Animate the bedroom
Arrêter les animations|Stop animations
Garder mes données dans un fichier|Keep my data in a file
Le site expliqué en une minute|The site in one minute
Ajoute ta première tâche|Add your first task
Connecte ton agenda Google|Connect your Google Calendar
Prépare un examen|Prepare an exam
Confirme ton adresse dans le mail reçu|Confirm your address in the email you got
Reçois tes rappels par mail|Get reminders by email
Habille ton personnage|Dress your character
Choisir|Choose
Pour commencer|Getting started
Masquer|Hide
(fait)|(done)
Le personnage ne se charge pas. Recharge la page.|The character didn't load. Reload the page.
Ouaf !|Woof!
On sort après ?|Walk later?
Snif snif.|Sniff sniff.
Une carotte, et on commence.|A carrot, and we start.
Bip bop.|Beep boop.
Calcul terminé : tu vas y arriver.|Calculation complete: you'll make it.
Tout est fini. Bravo !|All finished. Well done!
Chut, on travaille.|Shh, we're working.
Je garde ta place au chaud.|I'm keeping your seat warm.
Encore un petit effort.|Just a little more.
Rrrrr…|Purrr…
Tu commences, et moi je dors.|You start, I'll nap.
Une tâche, puis une caresse.|One task, then a cuddle.
Tout est fini. On fait la sieste ?|All finished. Nap time?
Il te reste cinq minutes.|Five minutes left.
Il te reste 5 minutes.|5 minutes left.
Le temps est écoulé. Est-ce que tu as terminé ?|Time's up. Are you done?
Temps écoulé. Termine ou ajoute 5 minutes.|Time's up. Finish or add 5 minutes.
Il faut ton autorisation. Clique à nouveau et accepte.|Your permission is needed. Click again and accept.
L'accès n'a pas été autorisé pour cette page.|Access was not allowed for this page.
Trop de demandes d'un coup. Réessaie dans quelques minutes.|Too many requests at once. Try again in a few minutes.
Ça n'a pas marché cette fois. Réessaie dans un instant.|That didn't work. Try again in a moment.
La demande a été annulée.|The request was cancelled.
Je lis tes mails|Reading your emails
Aucun nouveau mail à lire.|No new emails to read.
Rien de nouveau dans tes mails.|Nothing new in your emails.
Aucun nouveau cours trouvé dans ce fichier.|No new classes found in this file.
À l'heure pile|On time
Pas d'alarme|No alarm
15 minutes avant|15 minutes before
5 minutes avant|5 minutes before
1 heure avant|1 hour before
1 jour avant|1 day before
Modifier la tâche|Edit task
Tâche créée, avec une alarme.|Task created, with an alarm.
Tâche créée.|Task created.
Tâche supprimée.|Task deleted.
Étape supprimée.|Step deleted.
Clique sur ton nom pour changer de personnage.|Click your name to change character.
Ton plan de révision est prêt.|Your revision plan is ready.
Cette étape vient d'être modifiée. Ouvre-la à nouveau.|This step has just changed. Open it again.
La voix est activée.|Voice is on.
Étapes réparties selon leur durée.|Steps spread by length.
Ceci est un test. L'alarme fonctionne.|This is a test. The alarm works.
Je te rappelle dans 10 minutes.|I'll remind you in 10 minutes.
Pas encore confirmé. Clique sur le bouton dans le mail.|Not confirmed yet. Click the button in the email.
Rappels activés|Reminders on
Je te préviendrai avant tes examens.|I'll warn you before your exams.
Ce fichier n'est pas une sauvegarde de ce site.|This file is not a backup from this site.
Printemps|Spring
Été|Summer
Automne|Autumn
Hiver|Winter
Oiseaux|Birds
Grillons|Crickets
Pluie|Rain
Feu|Fire
L'enregistrement a échoué. Vérifie ta connexion.|Saving failed. Check your connection.
L'enregistrement a échoué. La mémoire du navigateur est peut-être pleine.|Saving failed. The browser's storage may be full.
Tes tâches n'ont pas pu être chargées. Recharge la page.|Your tasks could not be loaded. Reload the page.
Ton navigateur bloque les données du site. Quitte la navigation privée et recharge la page.|Your browser blocks this site's data. Leave private browsing and reload the page.
Où en est|Progress of
rien|nothing
Date de l'objectif|Goal date
Examen :|Exam:
Revoir :|Review:
Voilà ma voix.|This is my voice.
Écris tes souhaits et coche-les quand ils se réalisent : une fleur s'ouvre. Ajoute tes photos, elles sont aussi au mur de ta chambre.|Write your wishes and tick them when they come true: a flower opens. Add your photos, they also hang on your bedroom wall.
Lettre à moi-même|Letter to myself
Une lettre à moi-même|A letter to myself
L'écrire maintenant, la recevoir plus tard|Write it now, get it later
Écris-la aujourd'hui.|Write it today.
Elle t'attendra jusqu'à la fin de l'année.|It will wait for you until the end of the year.
Écrire ma lettre|Write my letter
Raconte où tu en es, ce que tu espères, ce que tu veux te rappeler.|Say where you are, what you hope for, what you want to remember.
Tu la recevras par mail à la date choisie.|You'll get it by email on the date you choose.
Ma lettre|My letter
Chère moi du futur,|Dear future me,
Cher moi du futur,|Dear future me,
À moi, plus tard,|To me, later,
Je veux la recevoir le|I want to get it on
À cette adresse|At this address
Sceller ma lettre|Seal my letter
Choisis une adresse que tu garderas longtemps.|Pick an address you'll keep for a long time.
La lettre reste sur le serveur du site jusqu'à son envoi, puis elle est effacée.|The letter stays on the site's server until it is sent, then it is erased.
N'y mets pas de mot de passe.|Don't put any passwords in it.
Mes lettres en route|My letters on their way
Annuler la lettre|Cancel the letter
À confirmer dans ton mail.|To confirm in your email.
Je plie la lettre…|Folding the letter…
Ta lettre est dans l'enveloppe|Your letter is in the envelope
Dernière étape : ouvre le mail envoyé à|Last step: open the email sent to
et clique sur « Confirmer » pour la sceller. Regarde aussi dans les spams.|and click “Confirm” to seal it. Check your spam folder too.
Choisis une date entre demain et dans cinq ans.|Choose a date between tomorrow and five years from now.
La lettre n'est pas partie. Elle est gardée ici, réessaie dans un moment.|The letter was not sent. It is kept here, try again in a moment.
Lettre annulée et effacée.|Letter cancelled and erased.
Écris-la aujourd'hui, elle arrive par mail à la date que tu choisis.|Write it today, it arrives by email on the date you choose.
Mes souhaits|My wishes
Écris un souhait. Le jour où il se réalise, coche-le et une fleur s'ouvre.|Write a wish. The day it comes true, tick it and a flower opens.
Nouveau souhait|New wish
Voir la mer|See the sea
Avant le|Before
Enlever ce souhait|Remove this wish
Souhait enlevé.|Wish removed.
Souhait réalisé, bravo !|A wish came true, well done!
Animer|Animate
Mon tableau|My board
Des images de ce que tu veux vivre. Il est aussi accroché au mur de ta chambre.|Pictures of what you want to live. It also hangs on your bedroom wall.
Choisir une photo|Choose a photo
Une phrase|A sentence
J'accroche la photo…|Hanging the photo…
Photo accrochée.|Photo added.
La photo n'est pas arrivée. Vérifie ta connexion.|The photo didn't arrive. Check your connection.
`);
  const N = { tâche: 'task', étape: 'step', jour: 'day', chose: 'thing', séance: 'session', événement: 'event', proposition: 'suggestion', chapitre: 'chapter', date: 'date', mail: 'email', partie: 'part', 'nouvelle chose': 'new thing' }, n = (k, w) => k + ' ' + (N[w] || w) + (+k > 1 || +k === 0 ? 's' : ''), W = 'tâche|étape|jour|chose|séance|événement|proposition|chapitre|date|mail|partie';
  const R = [[/^(\d+) personnes?, (\d+) projets? en cours$/, m => `${m[1]} ${m[1] === '1' ? 'person' : 'people'}, ${m[2]} active project${m[2] === '1' ? '' : 's'}`], [/^(\d+) sur (\d+)$/, m => `${m[1]} of ${m[2]}`], [/^Nouveau projet : (.+)$/, m => 'New project: ' + m[1]], [/^(.+) a terminé « (.+) »( \(\+\d+\))?$/, m => `${m[1]} finished “${m[2]}”${m[3] || ''}`], [/^« (.+) » est pour toi( \(\+\d+\))?$/, m => `“${m[1]}” is for you${m[2] || ''}`], [/^Qui s'occupe de : (.+)$/, m => 'Who does: ' + m[1]], [/^Il reste (\d+) jours?$/, m => m[1] === '1' ? '1 day left' : m[1] + ' days left'], [/^En retard de (\d+) jours?$/, m => m[1] === '1' ? '1 day late' : m[1] + ' days late'], [/^Ajouter à ma liste \((\d+)\)$/, m => `Add to my list (${m[1]})`], [/^(\d+) (?:travail|travaux) déjà remis, laissés? de côté\.$/, m => m[1] + ' already handed in, left out.'], [/^(\d+) cours ignorés?\.$/, m => m[1] + (m[1] === '1' ? ' course' : ' courses') + ' ignored.'], [/^(\d+) événements?, lu (.+)$/, m => `${n(m[1], 'événement')}, read ${t(m[2])}`], [/^(\d+) choses? à trier juste en dessous\.$/, m => `${n(m[1], 'chose')} to sort just below.`], [/^(\d+) choses? dans ta liste\.$/, m => `${n(m[1], 'chose')} in your list.`], [/^Arrive le (.+)$/, m => `Arrives on ${m[1]}`], [/^Rendez-vous le (.+)\.$/, m => `See you on ${m[1]}.`], [/^(.+) à (\d.*)$/, m => `${m[1]} at ${m[2]}`], [/^Réalisé le (.+)$/, m => `Came true on ${m[1]}`], [/^C'était pour le (.+)$/, m => `It was for ${m[1]}`], [/^Avant le (.+)$/, m => `Before ${m[1]}`], [/^(\d+) fleurs ouvertes sur (\d+)$/, m => `${m[1]} flowers open out of ${m[2]}`], [/^(\d+) sur (\d+) choses? faites? aujourd'hui$/, m => `${m[1]} of ${m[2]} done today`], [/^(\d+) sur (\d+)$/, m => `${m[1]} of ${m[2]}`], [/^(\d+) sur (\d+) étapes?(?:\. Ensuite : (.+))?$/, m => `${m[1]} of ${n(m[2], 'étape')}${m[3] ? '. Next: ' + m[3] : ''}`],
    [new RegExp(`^(\\d+) (${W})s?$`), m => n(m[1], m[2])], [/^Dans (\d+) jours?$/, m => `In ${n(m[1], 'jour')}`], [/^(\d+) jours? de retard$/, m => `${n(m[1], 'jour')} late`], [/^(Aujourd'hui|Demain) à (.+)$/, m => `${t(m[1])} at ${m[2]}`], [/^Prévue à (.+)$/, m => `Planned at ${m[1]}`], [/^pas encore faite$/, () => 'not done yet'], [/^Pas faite (?:le )?(.+)$/, m => `Not done ${m[1] === 'hier' ? 'yesterday' : 'on ' + m[1]}`],
    [/^J-(\d+)$/, m => `D-${m[1]}`], [/^(\d+) en retard$/, m => `${m[1]} late`], [/^(\d+) tâches? en cours(, rien en retard)?([.,]?)$/, m => `${n(m[1], 'tâche')} in progress${m[2] ? ', nothing late' : ''}${m[3]}`], [/^La plus proche : (.+)$/, m => `Next up: ${m[1]}`], [/^Reprise (?:le )?(.+)$/, m => `Back ${m[1] === 'demain' ? 'tomorrow' : 'on ' + m[1]}`], [/^Terminer : (.+)$/, m => `Finish: ${m[1]}`], [/^Reporter à demain : (.+)$/, m => `Move to tomorrow: ${m[1]}`], [/^Lancer le chrono : (.+)$/, m => `Start the timer: ${m[1]}`],
    [/^(Bonjour|Bonsoir) (.+)$/, m => `${m[1] === 'Bonjour' ? 'Hello' : 'Good evening'} ${m[2]}`], [/^Bienvenue,? (.+?)\. Clique sur ton nom pour changer de personnage\.$/, m => `Welcome, ${m[1]}. Click your name to change character.`], [/^Bienvenue (.+)\.$/, m => `Welcome ${m[1]}.`], [/^Mes cours, (.+)$/, m => `My classes, ${m[1]}`], [/^jusqu'à (.+)$/, m => `until ${m[1]}`], [/^Alarme : (.+)$/, m => `Alarm: ${m[1]}`], [/^alarme (.+)$/, m => `alarm ${m[1]}`],
    [/^mis à jour à l'instant$/, () => 'updated just now'], [/^mis à jour il y a (\d+) (min|h)$/, m => `updated ${m[1]} ${m[2]} ago`], [/^mis à jour (?:hier|le .+)$/, () => 'updated earlier'], [/^il y a (\d+) min$/, m => `${m[1]} min ago`], [/^il y a (\d+) h$/, m => `${m[1]} h ago`], [/^le (.+)$/, m => m[1]], [/^Connecté\. (\d+) événements? à venir(?:, lus (.+))?\.$/, m => `Connected. ${n(m[1], 'événement')} coming up${m[2] ? ', read ' + t(m[2]) : ''}.`], [/^Mes comptes \((\d+)\)$/, m => `My accounts (${m[1]})`], [/^(\d+) choses? à trier\.$/, m => `${n(m[1], 'chose')} to sort.`],
    [/^(\d+) séances? sur (\d+) jours?, (.+) en tout\.$/, m => `${n(m[1], 'séance')} over ${n(m[2], 'jour')}, ${m[3]} in total.`], [/^C'est serré : certains jours montent à (.+)\.$/, m => `It's tight: some days reach ${m[1]}.`], [/^et (\d+) de plus$/, m => `and ${m[1]} more`], [/^Nouveau plan prêt\. Le jour le plus chargé fait (.+)\.$/, m => `New plan ready. The busiest day is ${m[1]}.`], [/^(\d+) séances? en retard\. Je peux répartir le reste jusqu'à l'examen\.$/, m => `${n(m[1], 'séance')} late. I can spread the rest until the exam.`],
    [/^Ton plan est prêt\. Je te préviendrai (.+?) jours? avant\.$/, m => `Your plan is ready. I'll warn you ${m[1].replace(' et ', ' and ')} days before.`], [/^Encore (\d+) jours?(.*)$/, m => `${n(m[1], 'jour')} left${pace(m[2])}`], [/^C'est aujourd'hui(.*)$/, m => `It's today${pace(m[1])}`], [/^(\d+) sur (\d+) (.+)$/, m => `${m[1]} of ${m[2]} ${t(m[3])}`], [/^Ensuite : (.+)$/, m => `Next: ${t(m[1])}`], [/^\+(\d+) (.+?) cette semaine(.*)$/, m => `+${m[1]} ${t(m[2])} this week${fin(m[3])}`], [/^Rien de nouveau cette semaine(.*)$/, m => `Nothing new this week${fin(m[1])}`],
    [/^Mis à jour tout seul depuis Robotics Atlas, (.+)\.$/, m => `Updated by itself from Robotics Atlas, ${t(m[1])}.`], [/^Voir les (\d+) parties$/, m => `See the ${m[1]} parts`], [/^(Enlever|Ajouter) 1 : (.+)$/, m => `${m[1] === 'Ajouter' ? 'Add' : 'Remove'} 1: ${t(m[2])}`], [/^Les 8 dernières semaines : (.+)$/, m => `The last 8 weeks: ${m[1].replace('leçons', 'lessons')}`], [/^Imagine ta belle année (\d+)\. Qu'est-ce que tu veux voir arriver \?$/, m => `Imagine your beautiful ${m[1]}. What do you want to see happen?`],
    [/^Ouvre le fichier « mes-rappels » pour ajouter (\d+) dates? à ton calendrier\.$/, m => `Open the file “mes-rappels” to add ${n(m[1], 'date')} to your calendar.`], [/^(.+), (\d+ choses?|rien)$/, m => `${m[1]}, ${t(m[2])}`], [/^Commence par « (.+?) », (.+?)\.(.*)$/s, m => `Start with “${m[1]}”, ${m[2]}.${m[3] ? ' ' + t(m[3].trim()) : ''}`], [/^C'est pour : (.+)$/, m => `It's for: ${m[1]}`], [/^Tu as (\d+) étapes? à faire aujourd'hui, environ (.+?)(?:, et (\d+) cours)?\.$/, m => `You have ${n(m[1], 'étape')} to do today, about ${m[2]}${m[3] ? `, and ${m[3]} class${m[3] > 1 ? 'es' : ''}` : ''}.`], [/^Tu as (\d+) cours aujourd'hui\.$/, m => `You have ${m[1]} class${m[1] > 1 ? 'es' : ''} today.`], [/^Prochaine échéance : (.+), (demain|aujourd'hui|dans (\d+) jours)\.$/, m => `Next deadline: ${m[1]}, ${m[3] ? 'in ' + n(m[3], 'jour') : t(m[2])}.`],
    [/^On a (\d+) tâches? en retard\. On s'y met \?$/, m => `We have ${n(m[1], 'tâche')} late. Shall we start?`], [/^(?:(.+), on|On) commence par « (.+) » \?$/, m => `${m[1] ? m[1] + ', shall' : 'Shall'} we start with “${m[2]}”?`], [/^Et si on faisait « (.+) » \?$/, m => `How about “${m[1]}”?`], [/^Bravo, « (.+) » est terminé\.$/, m => `Well done, “${m[1]}” is finished.`], [/^Bravo, tâche terminée : (.+)$/, m => `Well done, task finished: ${m[1]}`], [/^Faite\. Prochaine fois : (.+)$/, m => `Done. Next time: ${m[1]}`], [/^On commence\. (.+)\. Tu as (\d+) minutes\.$/, m => `Let's start. ${m[1]}. You have ${m[2]} minutes.`], [/^(Commence par|Ensuite) : (.+), (\d+) minutes\.$/, m => `${m[1] === 'Ensuite' ? 'Then' : 'Start with'}: ${m[2]}, ${m[3]} minutes.`], [/^Dans (\d+) minutes : (.+)$/, m => `In ${m[1]} minutes: ${m[2]}`], [/^C'est l'heure : (.+)$/, m => `It's time: ${m[1]}`],
    [/^(\d+) (changements faits|tâches? à demain|événements? lus)\.?$/, m => `${m[1]} ${{ c: 'changes made', t: 'moved to tomorrow', é: 'events read' }[m[2][0]]}.`], [/^(.+) : (.+)$/s, m => D[m[1] + ' :'] ? `${D[m[1] + ' :']} ${m[2]}` : null], [/^Ajouter « (.+) »$/, m => `Add “${m[1]}”`], [/^Marquer comme fait : (.+)$/, m => `Mark as done: ${m[1]}`], [/^Copie reprise : (\d+) tâches?\.$/, m => `Copy restored: ${n(m[1], 'tâche')}.`], [/^Enregistré, avec une alarme à (.+)$/, m => `Saved, with an alarm at ${m[1]}`], [/^Ajouté à (.+)$/, m => `Added to ${m[1]}`], [/^(.+), (\d+) à faire(?:, (\d+) en retard)?$/, m => `${t(m[1])}, ${m[2]} to do${m[3] ? `, ${m[3]} late` : ''}`], [/^(\d+) jours$/, m => `${m[1]} days`], [/^(\d+) sur (\d+) parties$/, m => `${m[1]} of ${m[2]} parts`]];
  const pace = s => s.replace(', tu es dans le rythme', ', you are on track').replace(/, vise (\d+) par semaine/, ', aim for $1 a week').replace(', avance une étape cette semaine', ', do one step this week');
  const fin = s => s.replace(/\. À ce rythme, fini vers le (.+?)(?=\. Pour|\.$|$)/, '. At this pace, done around $1').replace(/\. Pour finir le (.+?) : (\d+) par semaine/, '. To finish by $1: $2 a week');
  const PLUS = window.EN_PLUS = {}; const lost = window.MANQUE = new Set();
  function one(k) { if (D[k] !== undefined) return D[k]; if (PLUS[k] !== undefined) return PLUS[k]; for (const [r, f] of R) { const m = r.exec(k); if (m) { const v = f(m); if (v != null) return v; } } return null; }
  function t(s) {
    if (typeof s !== 'string') return s; const k = s.replace(/[ \t]+/g, ' ').trim().replace(/’/g, "'"); if (!/[A-Za-zÀ-ÿ]{2}|^J-\d/.test(k)) return s; const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0]; let v = one(k); if (v !== null) return a + v + z;
    for (const [sep, j] of [[/\n+/, '\n'], [/(?<=[.?!])\s+/, ' '], [/, /, ', ']]) { const p = k.split(sep); if (p.length > 1) { let ok = 0; const o = p.map(x => { const y = one(x) ?? (sep.source !== ', ' ? (q => q !== x ? q : null)(t(x)) : null); if (y !== null && y !== undefined) { ok++; return y; } return x; }); if (ok) return a + o.join(j) + z; } }
    lost.add(k); return s;
  }
  window.TX = t;
  /* textes affichés : tout sauf ce que la personne a écrit */
  const SKIP = '.nm>span,.k>.nm,#tim h1,#clock,.bmi span,.ve,.md .e,.bt h2,#ral span,.iu,.ip small,.vb,option[data-u],script,style,textarea,[data-u],.rap span';
  const node = x => { if (x.nodeType === 3) { const p = x.parentElement; if (!p || p.closest(SKIP) && !p.matches('.rap small')) return; const v = t(x.data); if (v !== x.data) x.data = v; } else if (x.nodeType === 1) { if (x.matches('script,style')) return; for (const a of ['aria-label', 'placeholder', 'title']) { const v = x.getAttribute(a); if (v) { const w = t(v); if (w !== v) x.setAttribute(a, w); } } for (const c of x.childNodes) node(c); } };
  new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(node); else node(m.type === 'attributes' ? m.target : m.target); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'placeholder', 'title'] });
})();
