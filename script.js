// Authentication və İstifadəçi İdarəsi Sistemi
class TaskFlowAuth {
    constructor() {
        this.cariIstifadeci = null;
        this.istifadeciler = JSON.parse(localStorage.getItem('taskflow_users')) || {};
        this.sessiyalar = JSON.parse(localStorage.getItem('taskflow_sessions')) || {};
        this.init();
    }

    init() {
        // Mövcud sessiya yoxla
        const savedSession = localStorage.getItem('taskflow_current_session');
        if (savedSession) {
            const session = JSON.parse(savedSession);
            if (this.sessionGecerlidirmi(session)) {
                this.cariIstifadeci = this.istifadeciler[session.userId];
                this.showMainApp();
                return;
            }
        }
        this.showLandingPage();
    }

    // Parol şifrələmə (sadə hash)
    hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 32bit integer-ə çevir
        }
        return Math.abs(hash).toString(16);
    }

    // Email formatı yoxla
    emailGecerlidirmi(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // İstifadəçi adı mövcudluğunu yoxla
    istifadeciAdiMovcuddurmu(username) {
        return Object.values(this.istifadeciler).some(user => user.username === username);
    }

    // Email mövcudluğunu yoxla
    emailMovcuddurmu(email) {
        return Object.values(this.istifadeciler).some(user => user.email === email);
    }

    // İstifadəçi qeydiyyatı
    qeydiyyat(userData) {
        const { firstName, lastName, username, email, password, confirmPassword } = userData;

        // Validasiya
        if (!firstName || !lastName || !username || !email || !password) {
            throw new Error('Bütün sahələr mütləqdir');
        }

        if (password !== confirmPassword) {
            throw new Error('Parollar uyğun gəlmir');
        }

        if (password.length < 6) {
            throw new Error('Parol ən azı 6 simvol olmalıdır');
        }

        if (!this.emailGecerlidirmi(email)) {
            throw new Error('Email formatı düzgün deyil');
        }

        if (this.istifadeciAdiMovcuddurmu(username)) {
            throw new Error('Bu istifadəçi adı artıq mövcuddur');
        }

        if (this.emailMovcuddurmu(email)) {
            throw new Error('Bu email artıq qeydiyyatdan keçib');
        }

        // Yeni istifadəçi yarat
        const userId = Date.now().toString();
        const user = {
            id: userId,
            firstName,
            lastName,
            username,
            email,
            password: this.hashPassword(password),
            joinDate: new Date().toISOString(),
            avatar: '👤',
            isEmailVerified: false,
            stats: {
                issuesCreated: 0,
                issuesCompleted: 0,
                activeProjects: 0
            }
        };

        this.istifadeciler[userId] = user;
        this.saveUsers();

        // Avtomatik giriş
        this.createSession(user);
        return user;
    }

    // İstifadəçi girişi
    giris(loginData) {
        const { username, password, rememberMe } = loginData;

        if (!username || !password) {
            throw new Error('İstifadəçi adı və parol mütləqdir');
        }

        // İstifadəçini tap (username və ya email ilə)
        const user = Object.values(this.istifadeciler).find(u => 
            u.username === username || u.email === username
        );

        if (!user) {
            throw new Error('İstifadəçi tapılmadı');
        }

        if (user.password !== this.hashPassword(password)) {
            throw new Error('Parol səhvdir');
        }

        // Sessiya yarat
        this.createSession(user, rememberMe);
        return user;
    }

    // Sessiya yaratma
    createSession(user, rememberMe = false) {
        const sessionId = Date.now().toString();
        const session = {
            id: sessionId,
            userId: user.id,
            createdAt: Date.now(),
            expiresAt: Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000), // 30 gün və ya 1 gün
            rememberMe
        };

        this.sessiyalar[sessionId] = session;
        localStorage.setItem('taskflow_current_session', JSON.stringify(session));
        localStorage.setItem('taskflow_sessions', JSON.stringify(this.sessiyalar));

        this.cariIstifadeci = user;
        this.showMainApp();
    }

    // Sessiya yoxlaması
    sessionGecerlidirmi(session) {
        if (!session || !session.userId || !this.istifadeciler[session.userId]) {
            return false;
        }
        return Date.now() < session.expiresAt;
    }

    // Çıxış
    cixis() {
        const currentSession = localStorage.getItem('taskflow_current_session');
        if (currentSession) {
            const session = JSON.parse(currentSession);
            delete this.sessiyalar[session.id];
            localStorage.setItem('taskflow_sessions', JSON.stringify(this.sessiyalar));
        }

        localStorage.removeItem('taskflow_current_session');
        this.cariIstifadeci = null;
        this.showLandingPage();
    }

    // Parol unutma
    parolUnutma(email) {
        if (!this.emailGecerlidirmi(email)) {
            throw new Error('Email formatı düzgün deyil');
        }

        const user = Object.values(this.istifadeciler).find(u => u.email === email);
        if (!user) {
            throw new Error('Bu email ilə qeydiyyatdan keçmiş istifadəçi tapılmadı');
        }

        // Gerçək tətbiqdə email göndəriləcək, burada sadəcə simulasiya
        const resetToken = Date.now().toString();
        user.resetToken = resetToken;
        user.resetTokenExpiry = Date.now() + 60 * 60 * 1000; // 1 saat

        this.saveUsers();
        return resetToken;
    }

    // İstifadəçiləri saxla
    saveUsers() {
        localStorage.setItem('taskflow_users', JSON.stringify(this.istifadeciler));
    }

    // Landing səhifəsini göstər
    showLandingPage() {
        document.getElementById('landingPage').style.display = 'flex';
        document.querySelector('.container').classList.add('app-hidden');
    }

    // Ana tətbiqi göstər
    showMainApp() {
        document.getElementById('landingPage').style.display = 'none';
        document.querySelector('.container').classList.remove('app-hidden');
        
        // İstifadəçi məlumatlarını yenilə
        this.updateUserUI();
    }

    // İstifadəçi interfeysi yeniləmə
    updateUserUI() {
        if (this.cariIstifadeci) {
            document.getElementById('authButtons').style.display = 'none';
            document.getElementById('userInfo').style.display = 'flex';
            document.getElementById('userName').textContent = this.cariIstifadeci.firstName + ' ' + this.cariIstifadeci.lastName;
            document.getElementById('userAvatar').textContent = this.cariIstifadeci.avatar;
        } else {
            document.getElementById('authButtons').style.display = 'flex';
            document.getElementById('userInfo').style.display = 'none';
        }
    }

    // Cari istifadəçi məlumatı
    getCurrentUser() {
        return this.cariIstifadeci;
    }

    // İstifadəçi statistikalarını yenilə
    updateUserStats(action) {
        if (!this.cariIstifadeci) return;

        switch(action) {
            case 'issue_created':
                this.cariIstifadeci.stats.issuesCreated++;
                break;
            case 'issue_completed':
                this.cariIstifadeci.stats.issuesCompleted++;
                break;
            case 'project_created':
                this.cariIstifadeci.stats.activeProjects++;
                break;
        }

        this.istifadeciler[this.cariIstifadeci.id] = this.cariIstifadeci;
        this.saveUsers();
    }
}

class TaskFlowLayiheIdareetmesi {
    constructor() {
        // Cari istifadəçi məlumatını al
        this.auth = new TaskFlowAuth();
        this.cariIstifadeci = this.auth.getCurrentUser();
        
        if (!this.cariIstifadeci) {
            console.error('İstifadəçi giriş etməyib!');
            return;
        }

        // İstifadəçi-spesifik data key-ləri
        const userDataKey = `taskflow_${this.cariIstifadeci.id}`;
        
        this.meseleleri = JSON.parse(localStorage.getItem(`${userDataKey}_meseleleri`)) || [];
        this.layiheler = JSON.parse(localStorage.getItem(`${userDataKey}_layiheler`)) || [
            { id: 'default', name: 'Əsas Layihə', key: 'PROJ' }
        ];
        this.sprintler = JSON.parse(localStorage.getItem(`${userDataKey}_sprintler`)) || [
            { id: 'sprint1', name: 'Sprint 1', startDate: null, endDate: null, goal: '', active: false }
        ];
        
        // İstifadəçi sistemə öz məlumatları + komanda üzvləri
        this.istifadeciler = [
            { 
                id: this.cariIstifadeci.id, 
                name: `${this.cariIstifadeci.firstName} ${this.cariIstifadeci.lastName}` 
            },
            { id: 'john.doe', name: 'Con Do' },
            { id: 'jane.smith', name: 'Ceyn Smit' },
            { id: 'bob.johnson', name: 'Bob Conson' }
        ];
        
        this.cariLayihe = 'default';
        this.cariGorunus = 'list';
        this.cariFiltrlər = {
            types: ['story', 'task', 'bug', 'epic'],
            statuses: ['todo', 'in-progress', 'done'],
            priorities: ['highest', 'high', 'medium', 'low', 'lowest']
        };
        this.axtarisSorgusu = '';
        this.siralamaUsulu = 'created';
        this.siralamaQaydasI = 'desc';
        this.redakteMeseseli = null;
        this.gorunenMesele = null;
        this.meseleNomresi = this.meseleleri.length + 1;
        this.cariTarix = new Date();
        
        this.elementleriBaslat();
        this.hadiseleriBagla();
        this.render();
        this.statistikalarıYenile();
    }

    elementleriBaslat() {
        // Header elementləri
        this.layiheSecimi = document.getElementById('projectSelect');
        this.layiheYaratDuymesi = document.getElementById('createProjectBtn');
        this.siyahiGorunusDuymesi = document.getElementById('listViewBtn');
        this.kanbanGorunusDuymesi = document.getElementById('kanbanViewBtn');
        this.teqvimGorunusDuymesi = document.getElementById('calendarViewBtn');
        this.axtarisGirişi = document.getElementById('searchInput');
        this.axtarisDuymesi = document.getElementById('searchBtn');
        this.meseleYaratDuymesi = document.getElementById('createIssueBtn');
        this.acilirMenu = document.querySelector('.dropdown');
        this.acilirMenuDuymesi = document.querySelector('.dropdown-btn');
        this.ixracDuymesi = document.getElementById('exportBtn');
        this.idxalDuymesi = document.getElementById('importBtn');
        this.idxalFayli = document.getElementById('importFile');
        this.sprintIdaresiDuymesi = document.getElementById('sprintManagementBtn');
        
        // Sprint məlumatları
        this.cariSprintAdi = document.getElementById('currentSprintName');
        this.sprintTerqqiyati = document.getElementById('sprintProgress');
        this.sprintTerqqiyatiMetn = document.getElementById('sprintProgressText');
        this.sprintTarixleri = document.getElementById('sprintDates');
        
        // Filtr elementləri
        this.filtrSeciciləri = document.querySelectorAll('.filter-options input[type="checkbox"]');
        
        // Statistikalar
        this.ummumiMeselelər = document.getElementById('totalIssues');
        this.icradaMeselelər = document.getElementById('inProgressIssues');
        this.tamamlanmisMeselelər = document.getElementById('completedIssues');
        this.ummumiHekayeBalları = document.getElementById('totalStoryPoints');
        
        // Görünüşlər
        this.siyahiGorunusu = document.getElementById('listView');
        this.kanbanGorunusu = document.getElementById('kanbanView');
        this.teqvimGorunusu = document.getElementById('calendarView');
        
        // Siyahı görünüşü
        this.siralamaSecimi = document.getElementById('sortSelect');
        this.siralamaQaydasiDuymesi = document.getElementById('sortOrderBtn');
        this.meselelərSiyahisi = document.getElementById('issuesList');
        
        // Kanban görünüşü
        this.edilecekSutunu = document.getElementById('todoColumn');
        this.icradaSutunu = document.getElementById('inProgressColumn');
        this.bitdiSutunu = document.getElementById('doneColumn');
        this.edilecekSayi = document.getElementById('todoCount');
        this.icradaSayi = document.getElementById('inProgressCount');
        this.bitdiSayi = document.getElementById('doneCount');
        
        // Təqvim görünüşü
        this.teqvimTablosu = document.getElementById('calendarGrid');
        this.cariAy = document.getElementById('currentMonth');
        this.evvelkiAy = document.getElementById('prevMonth');
        this.novbetiAy = document.getElementById('nextMonth');
        
        // Məsələ modalı
        this.meseleModali = document.getElementById('issueModal');
        this.modalBasligi = document.getElementById('modalTitle');
        this.meseleNovu = document.getElementById('issueType');
        this.meselePrioriteti = document.getElementById('issuePriority');
        this.meseleXulasesi = document.getElementById('issueSummary');
        this.meseleTesviri = document.getElementById('issueDescription');
        this.meseleTeyinEdilmisi = document.getElementById('issueAssignee');
        this.meseleRaportcusu = document.getElementById('issueReporter');
        this.hekayeBalları = document.getElementById('storyPoints');
        this.meseleSprinti = document.getElementById('issueSprint');
        this.meseleSonTarixi = document.getElementById('issueDueDate');
        this.epikBolmesi = document.getElementById('epicSection');
        this.epikSecimi = document.getElementById('epicSelect');
        this.meseleyadSaxla = document.getElementById('saveIssue');
        this.meseleyadLegvEt = document.getElementById('cancelIssue');
        
        // Məsələ təfərrüatları modalı
        this.meseleTefeərruatlariModali = document.getElementById('issueDetailsModal');
        this.meseleAcari = document.getElementById('issueKey');
        this.meseleBasligi = document.getElementById('issueTitle');
        this.meseleTesviriTefeərruati = document.getElementById('issueDetailDescription');
        this.yeniSerh = document.getElementById('newComment');
        this.serhElaveDuymesi = document.getElementById('addCommentBtn');
        this.fealiyyetJurnali = document.getElementById('activityLog');
        this.meseleRedakteDuymesi = document.getElementById('editIssueBtn');
        this.meseleSilDuymesi = document.getElementById('deleteIssueBtn');
        this.meseleStatusSecimi = document.getElementById('issueStatusSelect');
        this.meseleNovuGosterilmesi = document.getElementById('issueTypeDisplay');
        this.meselePrioretiGosterilmesi = document.getElementById('issuePriorityDisplay');
        this.meseleTeyinEdilmisiGosterilmesi = document.getElementById('issueAssigneeDisplay');
        this.meseleRaportcusuGosterilmesi = document.getElementById('issueReporterDisplay');
        this.meseleHekayeBallaríGosterilmesi = document.getElementById('issueStoryPointsDisplay');
        this.meseleSonTarixiGosterilmesi = document.getElementById('issueDueDateDisplay');
        this.meseleYaradilmaGosterilmesi = document.getElementById('issueCreatedDisplay');
        this.meseleYenilenmeGosterilmesi = document.getElementById('issueUpdatedDisplay');
        
        // Sprint modalı
        this.sprintModali = document.getElementById('sprintModal');
        this.sprintBaslatDuymesi = document.getElementById('startSprintBtn');
        this.sprintTamamlaDuymesi = document.getElementById('completeSprintBtn');
        this.sprintYaratDuymesi = document.getElementById('createSprintBtn');
        this.sprintAdi = document.getElementById('sprintName');
        this.sprintBaslangicTarixi = document.getElementById('sprintStartDate');
        this.sprintBitisTarixi = document.getElementById('sprintEndDate');
        this.sprintMeqsedi = document.getElementById('sprintGoal');
        this.sprintSaxlaDuymesi = document.getElementById('saveSprintBtn');
        this.sprintLegvDuymesi = document.getElementById('cancelSprintBtn');
        
        // Bağlama düymələri
        this.baglamaDuymeleri = document.querySelectorAll('.close');
    }

    hadiseleriBagla() {
        // Header hadisələri
        this.meseleYaratDuymesi.addEventListener('click', () => this.meseleModaliniAc());
        this.siyahiGorunusDuymesi.addEventListener('click', () => this.gorunusuDeyis('list'));
        this.kanbanGorunusDuymesi.addEventListener('click', () => this.gorunusuDeyis('kanban'));
        this.teqvimGorunusDuymesi.addEventListener('click', () => this.gorunusuDeyis('calendar'));
        
        // Axtarış
        this.axtarisGirişi.addEventListener('input', (e) => {
            this.axtarisSorgusu = e.target.value.toLowerCase();
            this.render();
        });
        
        // Filtrlər
        this.filtrSeciciləri.forEach(checkbox => {
            checkbox.addEventListener('change', () => this.filtrleriYenile());
        });
        
        // Sıralama
        this.siralamaSecimi.addEventListener('change', (e) => {
            this.siralamaUsulu = e.target.value;
            this.render();
        });
        
        this.siralamaQaydasiDuymesi.addEventListener('click', () => {
            this.siralamaQaydasI = this.siralamaQaydasI === 'asc' ? 'desc' : 'asc';
            this.siralamaQaydasiDuymesi.textContent = this.siralamaQaydasI === 'asc' ? '↑' : '↓';
            this.render();
        });
        
        // Açılır menyu
        this.acilirMenuDuymesi.addEventListener('click', (e) => {
            e.stopPropagation();
            this.acilirMenu.classList.toggle('active');
        });
        
        document.addEventListener('click', () => {
            this.acilirMenu.classList.remove('active');
        });
        
        // İxrac/İdxal
        this.ixracDuymesi.addEventListener('click', () => this.melumatlariIxracEt());
        this.idxalDuymesi.addEventListener('click', () => this.idxalFayli.click());
        this.idxalFayli.addEventListener('change', (e) => this.melumatlariIdxalEt(e));
        
        // Sprint idarəsi
        this.sprintIdaresiDuymesi.addEventListener('click', () => this.sprintModaliniAc());
        
        // Təqvim naviqasiyası
        this.evvelkiAy.addEventListener('click', () => this.ayiDeyis(-1));
        this.novbetiAy.addEventListener('click', () => this.ayiDeyis(1));
        
        // Məsələ modalı
        this.meseleyadSaxla.addEventListener('click', () => this.meseleMelumatlariSaxla());
        this.meseleyadLegvEt.addEventListener('click', () => this.modaliBagla('issueModal'));
        
        this.meseleNovu.addEventListener('change', (e) => {
            this.epikBolmesi.style.display = e.target.value === 'story' ? 'block' : 'none';
        });
        
        // Məsələ təfərrüatları modalı
        this.serhElaveDuymesi.addEventListener('click', () => this.serhElavEt());
        this.meseleRedakteDuymesi.addEventListener('click', () => this.cariMeseleniRedakteEt());
        this.meseleSilDuymesi.addEventListener('click', () => this.cariMeseleniSil());
        this.meseleStatusSecimi.addEventListener('change', () => this.meseleStatusunuYenile());
        
        // Sprint modalı
        this.sprintBaslatDuymesi.addEventListener('click', () => this.sprintBaslat());
        this.sprintTamamlaDuymesi.addEventListener('click', () => this.sprintTamamla());
        this.sprintYaratDuymesi.addEventListener('click', () => this.sprintYarat());
        this.sprintSaxlaDuymesi.addEventListener('click', () => this.sprintSaxla());
        this.sprintLegvDuymesi.addEventListener('click', () => this.modaliBagla('sprintModal'));
        
        // Bağlama düymələri
        this.baglamaDuymeleri.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    modal.style.display = 'none';
                }
            });
        });
        
        // Modal arxa plan kliki
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
        
        // Klaviatura qısayolları
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.style.display = 'none';
                });
            }
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'i') {
                    e.preventDefault();
                    this.meseleModaliniAc();
                }
            }
        });
    }

    gorunusuDeyis(gorunus) {
        this.cariGorunus = gorunus;
        
        // Düymələri yenilə
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${gorunus}ViewBtn`).classList.add('active');
        
        // Görünüşləri yenilə
        document.querySelectorAll('.view-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${gorunus}View`).classList.add('active');
        
        if (gorunus === 'calendar') {
            this.teqvimiRender();
        } else {
            this.render();
        }
    }

    filtrleriYenile() {
        this.cariFiltrlər = {
            types: Array.from(document.querySelectorAll('.filter-options input[value="story"], .filter-options input[value="task"], .filter-options input[value="bug"], .filter-options input[value="epic"]'))
                .filter(cb => cb.checked).map(cb => cb.value),
            statuses: Array.from(document.querySelectorAll('.filter-options input[value="todo"], .filter-options input[value="in-progress"], .filter-options input[value="done"]'))
                .filter(cb => cb.checked).map(cb => cb.value),
            priorities: Array.from(document.querySelectorAll('.filter-options input[value="highest"], .filter-options input[value="high"], .filter-options input[value="medium"], .filter-options input[value="low"], .filter-options input[value="lowest"]'))
                .filter(cb => cb.checked).map(cb => cb.value)
        };
        this.render();
    }

    filtrEdilmisMeseleleriAl() {
        let filtered = this.meseleleri.filter(mesele => {
            // Axtarış filtri
            if (this.axtarisSorgusu) {
                const axtarisUygunlugu = 
                    mesele.xulase.toLowerCase().includes(this.axtarisSorgusu) ||
                    mesele.tesvir.toLowerCase().includes(this.axtarisSorgusu) ||
                    mesele.key.toLowerCase().includes(this.axtarisSorgusu);
                if (!axtarisUygunlugu) return false;
            }
            
            // Növ filtri
            if (!this.cariFiltrlər.types.includes(mesele.nov)) return false;
            
            // Status filtri
            if (!this.cariFiltrlər.statuses.includes(mesele.status)) return false;
            
            // Prioritet filtri
            if (!this.cariFiltrlər.priorities.includes(mesele.prioritet)) return false;
            
            return true;
        });

        // Sıralama
        filtered.sort((a, b) => {
            let comparison = 0;
            
            switch (this.siralamaUsulu) {
                case 'created':
                    comparison = new Date(a.yaradilmaTarixi) - new Date(b.yaradilmaTarixi);
                    break;
                case 'updated':
                    comparison = new Date(a.yenilenmeTarixi) - new Date(b.yenilenmeTarixi);
                    break;
                case 'priority':
                    const priorityOrder = { highest: 5, high: 4, medium: 3, low: 2, lowest: 1 };
                    comparison = priorityOrder[b.prioritet] - priorityOrder[a.prioritet];
                    break;
                case 'status':
                    const statusOrder = { 'todo': 1, 'in-progress': 2, 'done': 3 };
                    comparison = statusOrder[a.status] - statusOrder[b.status];
                    break;
                case 'assignee':
                    const aAssignee = this.istifadeciAdiniAl(a.teyinEdilmis) || 'Təyin Edilməyib';
                    const bAssignee = this.istifadeciAdiniAl(b.teyinEdilmis) || 'Təyin Edilməyib';
                    comparison = aAssignee.localeCompare(bAssignee);
                    break;
            }
            
            return this.siralamaQaydasI === 'asc' ? comparison : -comparison;
        });
        
        return filtered;
    }

    render() {
        if (this.cariGorunus === 'list') {
            this.siyahiGorunusunuRender();
        } else if (this.cariGorunus === 'kanban') {
            this.kanbanGorunusunuRender();
        }
        this.statistikalarıYenile();
    }

    siyahiGorunusunuRender() {
        const meselelər = this.filtrEdilmisMeseleleriAl();
        
        if (meselelər.length === 0) {
            this.meselelərSiyahisi.innerHTML = `
                <div class="empty-state">
                    <h3>Heç bir məsələ tapılmadı</h3>
                    <p>İlk məsələnizi yaradın və ya filtrlərınızı dəyişin</p>
                </div>
            `;
            return;
        }
        
        this.meselelərSiyahisi.innerHTML = meselelər.map(mesele => this.meseleSiyahiElementiniYarat(mesele)).join('');
    }

    kanbanGorunusunuRender() {
        const meselelər = this.filtrEdilmisMeseleleriAl();
        
        const edilecekMeselelər = meselelər.filter(mesele => mesele.status === 'todo');
        const icradaMeselelər = meselelər.filter(mesele => mesele.status === 'in-progress');
        const bitdiMeselelər = meselelər.filter(mesele => mesele.status === 'done');
        
        this.edilecekSutunu.innerHTML = edilecekMeselelər.map(mesele => this.kanbanKartiniYarat(mesele)).join('');
        this.icradaSutunu.innerHTML = icradaMeselelər.map(mesele => this.kanbanKartiniYarat(mesele)).join('');
        this.bitdiSutunu.innerHTML = bitdiMeselelər.map(mesele => this.kanbanKartiniYarat(mesele)).join('');
        
        this.edilecekSayi.textContent = edilecekMeselelər.length;
        this.icradaSayi.textContent = icradaMeselelər.length;
        this.bitdiSayi.textContent = bitdiMeselelər.length;
        
        this.dragVeDropAktivlesdmetur();
    }

    teqvimiRender() {
        const il = this.cariTarix.getFullYear();
        const ay = this.cariTarix.getMonth();
        
        this.cariAy.textContent = new Date(il, ay).toLocaleDateString('az-AZ', { 
            month: 'long', 
            year: 'numeric' 
        });
        
        const ilkGun = new Date(il, ay, 1);
        const sonGun = new Date(il, ay + 1, 0);
        const baslangicTarixi = new Date(ilkGun);
        baslangicTarixi.setDate(baslangicTarixi.getDate() - ilkGun.getDay());
        
        const bugun = new Date();
        const teqvim = [];
        
        // Başlıqlar
        const basliqlar = ['B.', 'B.e', 'Ç.a', 'Ç.', 'C.a', 'C.', 'Ş.'];
        basliqlar.forEach(basliq => {
            teqvim.push(`<div class="calendar-day header">${basliq}</div>`);
        });
        
        // Günlər
        for (let i = 0; i < 42; i++) {
            const cariTarix = new Date(baslangicTarixi);
            cariTarix.setDate(baslangicTarixi.getDate() + i);
            
            const cariAydirmi = cariTarix.getMonth() === ay;
            const bugundurmu = cariTarix.toDateString() === bugun.toDateString();
            const meseleVarmi = this.meseleleri.some(mesele => {
                if (!mesele.sonTarix) return false;
                const meseleTarixi = new Date(mesele.sonTarix);
                return meseleTarixi.toDateString() === cariTarix.toDateString();
            });
            
            const siniflar = [
                'calendar-day',
                !cariAydirmi ? 'other-month' : '',
                bugundurmu ? 'today' : '',
                meseleVarmi ? 'has-issues' : ''
            ].filter(Boolean).join(' ');
            
            teqvim.push(`
                <div class="${siniflar}" data-date="${cariTarix.toISOString().split('T')[0]}">
                    ${cariTarix.getDate()}
                </div>
            `);
        }
        
        this.teqvimTablosu.innerHTML = teqvim.join('');
    }

    ayiDeyis(istiqamet) {
        this.cariTarix.setMonth(this.cariTarix.getMonth() + istiqamet);
        this.teqvimiRender();
    }

    meseleSiyahiElementiniYarat(mesele) {
        const novIkonasi = this.novIkonasiniAl(mesele.nov);
        const prioritetIkonasi = this.prioritetIkonasiniAl(mesele.prioritet);
        const teyinEdilmisAdi = this.istifadeciAdiniAl(mesele.teyinEdilmis) || 'Təyin Edilməyib';
        
        return `
            <div class="issue-item" onclick="app.meseleTefeərruatlariniAc('${mesele.id}')">
                <div class="issue-header">
                    <span class="issue-key">${mesele.key}</span>
                    <div class="issue-meta">
                        <span class="issue-badge type-${mesele.nov}">${novIkonasi} ${this.novAdiniAl(mesele.nov)}</span>
                        <span class="issue-badge priority-${mesele.prioritet}">${prioritetIkonasi} ${this.prioritetAdiniAl(mesele.prioritet)}</span>
                        <span class="issue-badge status-${mesele.status}">${this.statusIkonasiniAl(mesele.status)} ${this.statusAdiniAl(mesele.status)}</span>
                    </div>
                </div>
                <div class="issue-summary">${this.htmliTəmiztə(mesele.xulase)}</div>
                <div class="issue-meta">
                    <div class="assignee-info">
                        👤 ${teyinEdilmisAdi}
                    </div>
                    ${mesele.hekayeBalları ? `<span class="story-points">${mesele.hekayeBalları} HB</span>` : ''}
                    ${mesele.sonTarix ? `<span class="due-date">📅 ${new Date(mesele.sonTarix).toLocaleDateString('az-AZ')}</span>` : ''}
                </div>
            </div>
        `;
    }

    kanbanKartiniYarat(mesele) {
        const novIkonasi = this.novIkonasiniAl(mesele.nov);
        const prioritetIkonasi = this.prioritetIkonasiniAl(mesele.prioritet);
        const teyinEdilmisAdi = this.istifadeciAdiniAl(mesele.teyinEdilmis) || 'Təyin Edilməyib';
        
        return `
            <div class="kanban-issue" draggable="true" data-id="${mesele.id}" onclick="app.meseleTefeərruatlariniAc('${mesele.id}')">
                <div class="issue-key">${mesele.key}</div>
                <div class="issue-summary">${this.htmliTəmiztə(mesele.xulase)}</div>
                <div class="issue-meta">
                    <span class="issue-badge type-${mesele.nov}">${novIkonasi}</span>
                    <span class="issue-badge priority-${mesele.prioritet}">${prioritetIkonasi}</span>
                    <div class="assignee-info">👤 ${teyinEdilmisAdi}</div>
                    ${mesele.hekayeBalları ? `<span class="story-points">${mesele.hekayeBalları}</span>` : ''}
                </div>
            </div>
        `;
    }

    dragVeDropAktivlesdmetur() {
        const kanbanMeselelər = document.querySelectorAll('.kanban-issue');
        const sutunlar = document.querySelectorAll('.column-content');
        
        kanbanMeselelər.forEach(mesele => {
            mesele.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', e.target.dataset.id);
                e.target.classList.add('dragging');
            });
            
            mesele.addEventListener('dragend', (e) => {
                e.target.classList.remove('dragging');
            });
        });
        
        sutunlar.forEach(sutun => {
            sutun.addEventListener('dragover', (e) => {
                e.preventDefault();
                sutun.classList.add('drag-over');
            });
            
            sutun.addEventListener('dragleave', () => {
                sutun.classList.remove('drag-over');
            });
            
            sutun.addEventListener('drop', (e) => {
                e.preventDefault();
                sutun.classList.remove('drag-over');
                
                const meseleId = e.dataTransfer.getData('text/plain');
                const yeniStatus = sutun.parentElement.dataset.status;
                
                this.meseleStatusunuIdileYenile(meseleId, yeniStatus);
            });
        });
    }

    meseleStatusunuIdileYenile(meseleId, yeniStatus) {
        const mesele = this.meseleleri.find(i => i.id === meseleId);
        if (mesele) {
            const kohneStatus = mesele.status;
            mesele.status = yeniStatus;
            mesele.yenilenmeTarixi = new Date().toISOString();
            this.fealiyyetElavEt(mesele, `Status ${this.statusAdiniAl(yeniStatus)} olaraq dəyişdirildi`);
            
            // Əgər məsələ tamamlandısa statistikları yenilə
            if (yeniStatus === 'done' && kohneStatus !== 'done') {
                this.auth.updateUserStats('issue_completed');
            }
            
            this.yaddaşaSaxla();
            this.render();
        }
    }

    meseleModaliniAc(mesele = null) {
        this.redakteMeseseli = mesele;
        this.meseleModali.style.display = 'block';
        
        if (mesele) {
            this.modalBasligi.textContent = 'Məsələni Redaktə Et';
            this.meseleNovu.value = mesele.nov;
            this.meselePrioriteti.value = mesele.prioritet;
            this.meseleXulasesi.value = mesele.xulase;
            this.meseleTesviri.value = mesele.tesvir;
            this.meseleTeyinEdilmisi.value = mesele.teyinEdilmis || '';
            this.meseleRaportcusu.value = mesele.raportcu;
            this.hekayeBalları.value = mesele.hekayeBalları || '';
            this.meseleSprinti.value = mesele.sprint || '';
            this.meseleSonTarixi.value = mesele.sonTarix ? mesele.sonTarix.split('T')[0] : '';
            this.epikSecimi.value = mesele.epik || '';
            this.meseleyadSaxla.textContent = 'Məsələni Yenilə';
        } else {
            this.modalBasligi.textContent = 'Məsələ Yarat';
            this.meseleFormunuTəmizlə();
            this.meseleyadSaxla.textContent = 'Məsələ Yarat';
        }
        
        this.epikBolmesi.style.display = this.meseleNovu.value === 'story' ? 'block' : 'none';
        this.epikSecimleriniYenile();
    }

    meseleFormunuTəmizlə() {
        this.meseleNovu.value = 'story';
        this.meselePrioriteti.value = 'medium';
        this.meseleXulasesi.value = '';
        this.meseleTesviri.value = '';
        this.meseleTeyinEdilmisi.value = '';
        this.meseleRaportcusu.value = 'current-user';
        this.hekayeBalları.value = '';
        this.meseleSprinti.value = '';
        this.meseleSonTarixi.value = '';
        this.epikSecimi.value = '';
    }

    epikSecimleriniYenile() {
        const epiklər = this.meseleleri.filter(mesele => mesele.nov === 'epic');
        this.epikSecimi.innerHTML = '<option value="">Epik Yoxdur</option>' + 
            epiklər.map(epik => `<option value="${epik.id}">${epik.xulase}</option>`).join('');
    }

    meseleMelumatlariSaxla() {
        const xulase = this.meseleXulasesi.value.trim();
        if (!xulase) {
            alert('Zəhmət olmasa məsələ üçün xülasə daxil edin.');
            return;
        }
        
        const meseleMelumatlari = {
            id: this.redakteMeseseli ? this.redakteMeseseli.id : Date.now().toString(),
            key: this.redakteMeseseli ? this.redakteMeseseli.key : `PROJ-${this.meseleNomresi}`,
            nov: this.meseleNovu.value,
            prioritet: this.meselePrioriteti.value,
            xulase,
            tesvir: this.meseleTesviri.value,
            teyinEdilmis: this.meseleTeyinEdilmisi.value || null,
            raportcu: this.meseleRaportcusu.value,
            hekayeBalları: this.hekayeBalları.value ? parseInt(this.hekayeBalları.value) : null,
            sprint: this.meseleSprinti.value || null,
            sonTarix: this.meseleSonTarixi.value || null,
            epik: this.epikSecimi.value || null,
            status: this.redakteMeseseli ? this.redakteMeseseli.status : 'todo',
            yaradilmaTarixi: this.redakteMeseseli ? this.redakteMeseseli.yaradilmaTarixi : new Date().toISOString(),
            yenilenmeTarixi: new Date().toISOString(),
            serhler: this.redakteMeseseli ? this.redakteMeseseli.serhler : [],
            fealiyyet: this.redakteMeseseli ? this.redakteMeseseli.fealiyyet : []
        };
        
        if (this.redakteMeseseli) {
            const index = this.meseleleri.findIndex(i => i.id === this.redakteMeseseli.id);
            this.meseleleri[index] = meseleMelumatlari;
            this.fealiyyetElavEt(meseleMelumatlari, 'Məsələ yeniləndi');
        } else {
            this.meseleleri.unshift(meseleMelumatlari);
            this.meseleNomresi++;
            this.fealiyyetElavEt(meseleMelumatlari, 'Məsələ yaradıldı');
            // Statistikaları yenilə
            this.auth.updateUserStats('issue_created');
        }
        
        this.yaddaşaSaxla();
        this.render();
        this.modaliBagla('issueModal');
    }

    meseleTefeərruatlariniAc(meseleId) {
        const mesele = this.meseleleri.find(i => i.id === meseleId);
        if (!mesele) return;
        
        this.gorunenMesele = mesele;
        this.meseleTefeərruatlariModali.style.display = 'block';
        
        this.meseleAcari.textContent = mesele.key;
        this.meseleBasligi.textContent = mesele.xulase;
        this.meseleTesviriTefeərruati.textContent = mesele.tesvir || 'Təsvir verilməyib';
        
        this.meseleStatusSecimi.value = mesele.status;
        this.meseleNovuGosterilmesi.innerHTML = `${this.novIkonasiniAl(mesele.nov)} ${this.novAdiniAl(mesele.nov)}`;
        this.meselePrioretiGosterilmesi.innerHTML = `${this.prioritetIkonasiniAl(mesele.prioritet)} ${this.prioritetAdiniAl(mesele.prioritet)}`;
        this.meseleTeyinEdilmisiGosterilmesi.textContent = this.istifadeciAdiniAl(mesele.teyinEdilmis) || 'Təyin Edilməyib';
        this.meseleRaportcusuGosterilmesi.textContent = this.istifadeciAdiniAl(mesele.raportcu);
        this.meseleHekayeBallaríGosterilmesi.textContent = mesele.hekayeBalları || 'Qiymətləndirilməyib';
        this.meseleSonTarixiGosterilmesi.textContent = mesele.sonTarix ? new Date(mesele.sonTarix).toLocaleDateString('az-AZ') : 'Yoxdur';
        this.meseleYaradilmaGosterilmesi.textContent = new Date(mesele.yaradilmaTarixi).toLocaleDateString('az-AZ');
        this.meseleYenilenmeGosterilmesi.textContent = new Date(mesele.yenilenmeTarixi).toLocaleDateString('az-AZ');
        
        this.fealiyyetiRender(mesele);
    }

    fealiyyetiRender(mesele) {
        const fealiyyetler = [...(mesele.fealiyyet || []), ...(mesele.serhler || [])];
        fealiyyetler.sort((a, b) => new Date(b.vaxtdamgasi) - new Date(a.vaxtdamgasi));
        
        this.fealiyyetJurnali.innerHTML = fealiyyetler.map(fealiyyət => `
            <div class="activity-item">
                <div class="activity-meta">
                    ${this.istifadeciAdiniAl(fealiyyət.istifadeci)} • ${new Date(fealiyyət.vaxtdamgasi).toLocaleString('az-AZ')}
                </div>
                <div class="activity-content">${this.htmliTəmiztə(fealiyyət.mezmun)}</div>
            </div>
        `).join('');
    }

    serhElavEt() {
        const mezmun = this.yeniSerh.value.trim();
        if (!mezmun || !this.gorunenMesele) return;
        
        const serh = {
            id: Date.now().toString(),
            istifadeci: 'current-user',
            mezmun,
            vaxtdamgasi: new Date().toISOString(),
            nov: 'comment'
        };
        
        if (!this.gorunenMesele.serhler) {
            this.gorunenMesele.serhler = [];
        }
        this.gorunenMesele.serhler.push(serh);
        
        this.gorunenMesele.yenilenmeTarixi = new Date().toISOString();
        this.yeniSerh.value = '';
        
        this.yaddaşaSaxla();
        this.fealiyyetiRender(this.gorunenMesele);
    }

    fealiyyetElavEt(mesele, feal) {
        if (!mesele.fealiyyet) {
            mesele.fealiyyet = [];
        }
        
        mesele.fealiyyet.push({
            id: Date.now().toString(),
            istifadeci: 'current-user',
            mezmun: feal,
            vaxtdamgasi: new Date().toISOString(),
            nov: 'activity'
        });
    }

    cariMeseleniRedakteEt() {
        if (this.gorunenMesele) {
            this.meseleTefeərruatlariModali.style.display = 'none';
            this.meseleModaliniAc(this.gorunenMesele);
        }
    }

    cariMeseleniSil() {
        if (this.gorunenMesele && confirm('Bu məsələni silmək istədiyinizdən əminsiniz?')) {
            this.meseleleri = this.meseleleri.filter(i => i.id !== this.gorunenMesele.id);
            this.yaddaşaSaxla();
            this.render();
            this.meseleTefeərruatlariModali.style.display = 'none';
        }
    }

    meseleStatusunuYenile() {
        if (this.gorunenMesele) {
            const köhnəStatus = this.gorunenMesele.status;
            const yeniStatus = this.meseleStatusSecimi.value;
            
            if (köhnəStatus !== yeniStatus) {
                this.gorunenMesele.status = yeniStatus;
                this.gorunenMesele.yenilenmeTarixi = new Date().toISOString();
                this.fealiyyetElavEt(this.gorunenMesele, `Status ${this.statusAdiniAl(köhnəStatus)} -dən ${this.statusAdiniAl(yeniStatus)} -ə dəyişdirildi`);
                this.yaddaşaSaxla();
                this.render();
            }
        }
    }

    sprintModaliniAc() {
        this.sprintModali.style.display = 'block';
        const aktivSprint = this.sprintler.find(s => s.active);
        
        if (aktivSprint) {
            this.sprintAdi.value = aktivSprint.name;
            this.sprintBaslangicTarixi.value = aktivSprint.startDate ? aktivSprint.startDate.split('T')[0] : '';
            this.sprintBitisTarixi.value = aktivSprint.endDate ? aktivSprint.endDate.split('T')[0] : '';
            this.sprintMeqsedi.value = aktivSprint.goal || '';
        }
    }

    sprintBaslat() {
        const aktivSprint = this.sprintler.find(s => s.active);
        if (!aktivSprint) {
            const yeniSprint = {
                id: Date.now().toString(),
                name: `Sprint ${this.sprintler.length + 1}`,
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                goal: '',
                active: true
            };
            this.sprintler.push(yeniSprint);
            this.yaddaşaSaxla();
            this.sprintMelumatlariYenile();
        }
    }

    sprintTamamla() {
        const aktivSprint = this.sprintler.find(s => s.active);
        if (aktivSprint) {
            aktivSprint.active = false;
            aktivSprint.endDate = new Date().toISOString();
            this.yaddaşaSaxla();
            this.sprintMelumatlariYenile();
        }
    }

    sprintYarat() {
        const yeniSprint = {
            id: Date.now().toString(),
            name: `Sprint ${this.sprintler.length + 1}`,
            startDate: null,
            endDate: null,
            goal: '',
            active: false
        };
        this.sprintler.push(yeniSprint);
        this.yaddaşaSaxla();
    }

    sprintSaxla() {
        const aktivSprint = this.sprintler.find(s => s.active) || this.sprintler[this.sprintler.length - 1];
        if (aktivSprint) {
            aktivSprint.name = this.sprintAdi.value;
            aktivSprint.startDate = this.sprintBaslangicTarixi.value;
            aktivSprint.endDate = this.sprintBitisTarixi.value;
            aktivSprint.goal = this.sprintMeqsedi.value;
            this.yaddaşaSaxla();
            this.sprintMelumatlariYenile();
        }
        this.modaliBagla('sprintModal');
    }

    sprintMelumatlariYenile() {
        const aktivSprint = this.sprintler.find(s => s.active);
        if (aktivSprint) {
            this.cariSprintAdi.textContent = aktivSprint.name;
            
            const ummumiMeselelər = this.meseleleri.filter(i => i.sprint === 'current').length;
            const tamamlanmisMeselelər = this.meseleleri.filter(i => i.sprint === 'current' && i.status === 'done').length;
            const tərəqqi = ummumiMeselelər > 0 ? (tamamlanmisMeselelər / ummumiMeselelər) * 100 : 0;
            
            this.sprintTerqqiyati.style.width = `${tərəqqi}%`;
            this.sprintTerqqiyatiMetn.textContent = `${Math.round(tərəqqi)}% Tamamlandı`;
            
            if (aktivSprint.startDate && aktivSprint.endDate) {
                const başlamaTarixi = new Date(aktivSprint.startDate).toLocaleDateString('az-AZ');
                const bitişTarixi = new Date(aktivSprint.endDate).toLocaleDateString('az-AZ');
                this.sprintTarixleri.textContent = `${başlamaTarixi} - ${bitişTarixi}`;
            } else {
                this.sprintTarixleri.textContent = 'Aktiv sprint yoxdur';
            }
        } else {
            this.cariSprintAdi.textContent = 'Aktiv Sprint Yoxdur';
            this.sprintTerqqiyati.style.width = '0%';
            this.sprintTerqqiyatiMetn.textContent = '0% Tamamlandı';
            this.sprintTarixleri.textContent = 'Aktiv sprint yoxdur';
        }
    }

    statistikalarıYenile() {
        const ummumiMeselelər = this.meseleleri.length;
        const icradaMeselelər = this.meseleleri.filter(i => i.status === 'in-progress').length;
        const tamamlanmisMeselelər = this.meseleleri.filter(i => i.status === 'done').length;
        const ummumiHekayeBalları = this.meseleleri.reduce((total, mesele) => total + (mesele.hekayeBalları || 0), 0);
        
        this.ummumiMeselelər.textContent = ummumiMeselelər;
        this.icradaMeselelər.textContent = icradaMeselelər;
        this.tamamlanmisMeselelər.textContent = tamamlanmisMeselelər;
        this.ummumiHekayeBalları.textContent = ummumiHekayeBalları;
        
        this.sprintMelumatlariYenile();
    }

    melumatlariIxracEt() {
        const məlumatlar = {
            meselelər: this.meseleleri,
            layiheler: this.layiheler,
            sprintler: this.sprintler,
            ixracTarixi: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(məlumatlar, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `jira-yedek-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.acilirMenu.classList.remove('active');
    }

    melumatlariIdxalEt(event) {
        const fayl = event.target.files[0];
        if (!fayl) return;
        
        const oxuyucu = new FileReader();
        oxuyucu.onload = (e) => {
            try {
                const məlumatlar = JSON.parse(e.target.result);
                
                if (məlumatlar.meselelər && Array.isArray(məlumatlar.meselelər)) {
                    if (confirm('Bu, bütün mövcud məlumatları əvəz edəcək. Əminsiniz?')) {
                        this.meseleleri = məlumatlar.meselelər;
                        if (məlumatlar.layiheler) this.layiheler = məlumatlar.layiheler;
                        if (məlumatlar.sprintler) this.sprintler = məlumatlar.sprintler;
                        this.yaddaşaSaxla();
                        this.render();
                        alert('Məlumatlar uğurla idxal edildi!');
                    }
                } else {
                    alert('Yanlış fayl formatı!');
                }
            } catch (error) {
                alert('Fayl oxunmasında xəta: ' + error.message);
            }
        };
        oxuyucu.readAsText(fayl);
        
        event.target.value = '';
        this.acilirMenu.classList.remove('active');
    }

    modaliBagla(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    novIkonasiniAl(nov) {
        const ikonalar = {
            story: '📘',
            task: '✅',
            bug: '🐛',
            epic: '📚'
        };
        return ikonalar[nov] || '📄';
    }

    prioritetIkonasiniAl(prioritet) {
        const ikonalar = {
            highest: '🔴',
            high: '🟠',
            medium: '🟡',
            low: '🟢',
            lowest: '🔵'
        };
        return ikonalar[prioritet] || '⚪';
    }

    statusIkonasiniAl(status) {
        const ikonalar = {
            'todo': '📝',
            'in-progress': '🚧',
            'done': '✅'
        };
        return ikonalar[status] || '📄';
    }

    novAdiniAl(nov) {
        const adlar = {
            story: 'Hekayə',
            task: 'Tapşırıq',
            bug: 'Xəta',
            epic: 'Epik'
        };
        return adlar[nov] || nov;
    }

    prioritetAdiniAl(prioritet) {
        const adlar = {
            highest: 'Ən Yüksək',
            high: 'Yüksək',
            medium: 'Orta',
            low: 'Aşağı',
            lowest: 'Ən Aşağı'
        };
        return adlar[prioritet] || prioritet;
    }

    statusAdiniAl(status) {
        const adlar = {
            'todo': 'Ediləcək',
            'in-progress': 'İcrada',
            'done': 'Bitdi'
        };
        return adlar[status] || status;
    }

    istifadeciAdiniAl(istifadeciId) {
        const istifadeci = this.istifadeciler.find(u => u.id === istifadeciId);
        return istifadeci ? istifadeci.name : null;
    }

    yaddaşaSaxla() {
        if (!this.cariIstifadeci) return;
        
        const userDataKey = `taskflow_${this.cariIstifadeci.id}`;
        localStorage.setItem(`${userDataKey}_meseleleri`, JSON.stringify(this.meseleleri));
        localStorage.setItem(`${userDataKey}_layiheler`, JSON.stringify(this.layiheler));
        localStorage.setItem(`${userDataKey}_sprintler`, JSON.stringify(this.sprintler));
    }

    htmliTəmiztə(metn) {
        const div = document.createElement('div');
        div.textContent = metn;
        return div.innerHTML;
    }
}

// Authentication Event Handlers
class TaskFlowAuthUI {
    constructor() {
        this.auth = new TaskFlowAuth();
        this.app = null;
        this.initEventListeners();
    }

    initEventListeners() {
        // Landing page düymələri
        document.getElementById('landingLogin')?.addEventListener('click', () => this.openLoginModal());
        document.getElementById('landingRegister')?.addEventListener('click', () => this.openRegisterModal());

        // Header düymələri
        document.getElementById('loginBtn')?.addEventListener('click', () => this.openLoginModal());
        document.getElementById('registerBtn')?.addEventListener('click', () => this.openRegisterModal());
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());

        // Modal keçidləri
        document.getElementById('switchToRegister')?.addEventListener('click', () => {
            this.closeModal('loginModal');
            this.openRegisterModal();
        });
        document.getElementById('switchToLogin')?.addEventListener('click', () => {
            this.closeModal('registerModal');
            this.openLoginModal();
        });

        // Forgot password
        document.getElementById('forgotPasswordBtn')?.addEventListener('click', () => {
            this.closeModal('loginModal');
            this.openForgotPasswordModal();
        });
        document.getElementById('backToLogin')?.addEventListener('click', () => {
            this.closeModal('forgotPasswordModal');
            this.openLoginModal();
        });

        // Form submit-ləri
        document.getElementById('loginSubmitBtn')?.addEventListener('click', () => this.handleLogin());
        document.getElementById('registerSubmitBtn')?.addEventListener('click', () => this.handleRegister());
        document.getElementById('forgotSubmitBtn')?.addEventListener('click', () => this.handleForgotPassword());

        // Profile düymələri
        document.getElementById('profileBtn')?.addEventListener('click', () => this.openProfileModal());

        // Modal bağlama
        document.querySelectorAll('.modal .close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });

        // Modal kənar sahəyə klik
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // Enter key event-ləri
        document.getElementById('loginPassword')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });
        document.getElementById('registerConfirmPassword')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleRegister();
        });
    }

    openLoginModal() {
        this.clearErrors();
        document.getElementById('loginModal').style.display = 'block';
        document.getElementById('loginUsername').focus();
    }

    openRegisterModal() {
        this.clearErrors();
        document.getElementById('registerModal').style.display = 'block';
        document.getElementById('registerFirstName').focus();
    }

    openForgotPasswordModal() {
        this.clearErrors();
        document.getElementById('forgotPasswordModal').style.display = 'block';
        document.getElementById('forgotEmail').focus();
    }

    openProfileModal() {
        const user = this.auth.getCurrentUser();
        if (!user) return;

        // Profil məlumatlarını doldur
        document.getElementById('profileFirstName').value = user.firstName;
        document.getElementById('profileLastName').value = user.lastName;
        document.getElementById('profileUsername').value = user.username;
        document.getElementById('profileEmail').value = user.email;
        document.getElementById('profileJoinDate').value = new Date(user.joinDate).toLocaleDateString('az-AZ');
        document.getElementById('profileAvatar').textContent = user.avatar;

        // Statistikaları yenilə
        document.getElementById('profileIssuesCreated').textContent = user.stats.issuesCreated;
        document.getElementById('profileIssuesCompleted').textContent = user.stats.issuesCompleted;
        document.getElementById('profileActiveProjects').textContent = user.stats.activeProjects;

        document.getElementById('profileModal').style.display = 'block';
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        this.clearErrors();
    }

    handleLogin() {
        try {
            const loginData = {
                username: document.getElementById('loginUsername').value.trim(),
                password: document.getElementById('loginPassword').value,
                rememberMe: document.getElementById('rememberMe').checked
            };

            this.auth.giris(loginData);
            this.closeModal('loginModal');
            this.initMainApp();
            this.clearLoginForm();
        } catch (error) {
            this.showError('loginError', error.message);
        }
    }

    handleRegister() {
        try {
            const agreeTerms = document.getElementById('agreeTerms').checked;
            if (!agreeTerms) {
                throw new Error('İstifadə şərtlərini qəbul etməlisiniz');
            }

            const userData = {
                firstName: document.getElementById('registerFirstName').value.trim(),
                lastName: document.getElementById('registerLastName').value.trim(),
                username: document.getElementById('registerUsername').value.trim(),
                email: document.getElementById('registerEmail').value.trim(),
                password: document.getElementById('registerPassword').value,
                confirmPassword: document.getElementById('registerConfirmPassword').value
            };

            this.auth.qeydiyyat(userData);
            this.closeModal('registerModal');
            this.initMainApp();
            this.clearRegisterForm();
        } catch (error) {
            this.showError('registerError', error.message);
        }
    }

    handleForgotPassword() {
        try {
            const email = document.getElementById('forgotEmail').value.trim();
            const resetToken = this.auth.parolUnutma(email);
            
            this.showSuccess('forgotSuccess', 
                `Parol bərpası linki ${email} ünvanına göndərildi. (Simulasiya: ${resetToken})`);
            document.getElementById('forgotSubmitBtn').style.display = 'none';
        } catch (error) {
            this.showError('forgotError', error.message);
        }
    }

    logout() {
        this.auth.cixis();
    }

    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }

    showSuccess(elementId, message) {
        const successElement = document.getElementById(elementId);
        successElement.textContent = message;
        successElement.style.display = 'block';
    }

    clearErrors() {
        document.querySelectorAll('.auth-error, .auth-success').forEach(el => {
            el.style.display = 'none';
            el.textContent = '';
        });
    }

    clearLoginForm() {
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('rememberMe').checked = false;
    }

    clearRegisterForm() {
        document.getElementById('registerFirstName').value = '';
        document.getElementById('registerLastName').value = '';
        document.getElementById('registerUsername').value = '';
        document.getElementById('registerEmail').value = '';
        document.getElementById('registerPassword').value = '';
        document.getElementById('registerConfirmPassword').value = '';
        document.getElementById('agreeTerms').checked = false;
    }

    initMainApp() {
        // Ana tətbiqi işə sal
        if (!this.app) {
            this.app = new TaskFlowLayiheIdareetmesi();
        }
    }
}

// Tətbiqi başlat
const authUI = new TaskFlowAuthUI();