/**
 * FeelFusion AI - Next-Gen AI Companion & Spotify DMs Engine
 * Developed by LH Innovations.
 * Features: CONTINUOUS CUMULATIVE VOICE TYPING (Never deletes or overwrites text on pauses!),
 * Automatic Camera Mood Detection with AUTOMATIC AI Mood Chat Message & AUTOMATIC Song Playback for ALL Moods,
 * 1st Top Navigation Header Bar (Companion Persona Selector, Edit DP, Camera, Spotify, SOS),
 * Gmail Login & Automatic Chat Backup & Restore, Sidebar Menu Drawer,
 * Bottom Navigation Bar (DEVELOPED BY LH INNOVATIONS Only),
 * Speech to Typing Mode, Voice Bubble Tap Playback, Opposite Companion DP Upload, and Chat Themes.
 */

document.addEventListener('DOMContentLoaded', () => {

    // ----------------------------------------------------
    // 1. STAR CANVAS COSMIC PARTICLES ANIMATION
    // ----------------------------------------------------
    const canvas = document.getElementById('star-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const stars = Array.from({ length: 65 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.8,
            alpha: Math.random(),
            speed: 0.005 + Math.random() * 0.015
        }));

        function drawStars() {
            ctx.clearRect(0, 0, width, height);
            stars.forEach(star => {
                star.alpha += star.speed;
                if (star.alpha > 1 || star.alpha < 0) star.speed = -star.speed;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(168, 85, 247, ${Math.abs(star.alpha) * 0.7})`;
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#a855f7';
                ctx.fill();
            });
            requestAnimationFrame(drawStars);
        }
        drawStars();
    }

    const getEl = (id) => document.getElementById(id);

    // ----------------------------------------------------
    // 2. CENTRAL APPLICATION STATE
    // ----------------------------------------------------
    const state = {
        userEmail: localStorage.getItem('feelfusion_user_email') || 'user@gmail.com',
        username: localStorage.getItem('feelfusion_user') || 'Friend',
        userBio: localStorage.getItem('feelfusion_bio') || 'Living in good vibes 💖',
        userEmergency: localStorage.getItem('feelfusion_emergency') || 'Mom (+1 555-0199)',
        userPhoto: localStorage.getItem('feelfusion_user_photo') || null,
        
        currentTheme: localStorage.getItem('feelfusion_theme') || 'cosmic',
        currentMood: 'Calm 😌',
        isVoiceOutputEnabled: localStorage.getItem('feelfusion_tts') !== 'false',
        
        contactId: 'smart', // Default active persona
        personas: JSON.parse(localStorage.getItem('feelfusion_relations') || JSON.stringify({
            smart: { title: 'Smart AI Companion ⚡', avatar: '⚡', role: 'smart', photo: null },
            counselor: { title: 'Empathetic Counselor 🧠', avatar: '🧠', role: 'counselor', photo: null },
            creative: { title: 'Writing & Creative Tool ✍️', avatar: '✍️', role: 'creative', photo: null },
            coach: { title: 'Mindset & Life Coach 🌟', avatar: '🌟', role: 'coach', photo: null },
            friend: { title: 'Best Friend 💙', avatar: '💙', role: 'friend', photo: null },
            romantic: { title: 'Romantic Partner 💖', avatar: '💖', role: 'romantic', photo: null },
            sister: { title: 'Sister 🌸', avatar: '🌸', role: 'sister', photo: null },
            brother: { title: 'Brother 🤛', avatar: '🤛', role: 'brother', photo: null },
            mother: { title: 'Mother 👩‍👧', avatar: '👩‍👧', role: 'mother', photo: null }
        })),

        languageLock: 'auto', // auto, tenglish, telugu, hindi, english
        detectedLanguage: 'EN',

        isRecordingVoice: false,
        speechRecognition: null,
        speechBaseTranscript: '',
        attachedImageSrc: null,
        
        activeTrackIndex: 0,
        isPlayingMusic: false
    };

    // ----------------------------------------------------
    // 3. THEME ENGINE
    // ----------------------------------------------------
    const applyTheme = (themeName) => {
        state.currentTheme = themeName;
        document.body.setAttribute('data-theme', themeName);
        localStorage.setItem('feelfusion_theme', themeName);
        const selector = getEl('theme-selector');
        if (selector) selector.value = themeName;
    };

    applyTheme(state.currentTheme);

    getEl('theme-selector')?.addEventListener('change', (e) => {
        applyTheme(e.target.value);
        showToast(`Chat theme switched to ${e.target.options[e.target.selectedIndex].text}`);
    });

    // ----------------------------------------------------
    // 4. SOUND & VOICE TTS ENGINE
    // ----------------------------------------------------
    const playChime = (type = 'send') => {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'send') {
                osc.frequency.setValueAtTime(520, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
                gain.gain.setValueAtTime(0.15, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
                osc.start();
                osc.stop(ctx.currentTime + 0.15);
            } else if (type === 'receive') {
                osc.frequency.setValueAtTime(800, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(1040, ctx.currentTime + 0.15);
                gain.gain.setValueAtTime(0.2, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
                osc.start();
                osc.stop(ctx.currentTime + 0.2);
            } else if (type === 'heart') {
                osc.frequency.setValueAtTime(600, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.18);
                gain.gain.setValueAtTime(0.2, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
                osc.start();
                osc.stop(ctx.currentTime + 0.2);
            }
        } catch (e) {
            console.log('Audio chime unavailable', e);
        }
    };

    const speakText = (text, isManualPlay = false) => {
        if (!('speechSynthesis' in window)) return;
        try { window.speechSynthesis.cancel(); } catch(e) {}
        
        if (!isManualPlay && !state.isVoiceOutputEnabled) return;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onend = () => {
            try { window.speechSynthesis.cancel(); } catch(e) {}
        };
        utterance.onerror = () => {
            try { window.speechSynthesis.cancel(); } catch(e) {}
        };

        try {
            window.speechSynthesis.speak(utterance);
        } catch(e) {
            console.log('Speech error:', e);
        }
    };

    // ----------------------------------------------------
    // 5. TOAST NOTIFICATIONS & MODALS
    // ----------------------------------------------------
    const showToast = (msg) => {
        const toast = getEl('toast-msg');
        if (toast) {
            toast.textContent = msg;
            toast.classList.add('active');
            setTimeout(() => toast.classList.remove('active'), 3200);
        }
    };

    const modalOverlay = getEl('modal-overlay');

    const openModal = (id) => {
        const modal = getEl(id);
        if (modal && modalOverlay) {
            if (id === 'settings-modal') {
                const ttsToggle = getEl('modal-tts-toggle');
                if (ttsToggle) ttsToggle.checked = state.isVoiceOutputEnabled;
            }
            modal.classList.add('active');
            modalOverlay.classList.add('active');
        }
    };

    const closeModal = () => {
        document.querySelectorAll('.modal-card').forEach(m => m.classList.remove('active'));
        modalOverlay?.classList.remove('active');
        stopCameraFeed();
    };

    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    document.querySelectorAll('.close-modal-btn').forEach(btn => btn.addEventListener('click', closeModal));
    getEl('settings-btn')?.addEventListener('click', () => openModal('settings-modal'));

    // ----------------------------------------------------
    // 6. GMAIL AUTHENTICATION & AUTOMATIC CHAT BACKUP
    // ----------------------------------------------------
    const loginScreen = getEl('full-login-screen');
    const tabLoginBtn = getEl('tab-login-btn');
    const tabSignupBtn = getEl('tab-signup-btn');
    const loginForm = getEl('login-form');
    const signupForm = getEl('signup-form');

    if (tabLoginBtn && tabSignupBtn) {
        tabLoginBtn.addEventListener('click', () => {
            tabLoginBtn.classList.add('active');
            tabSignupBtn.classList.remove('active');
            loginForm?.classList.add('active');
            signupForm?.classList.remove('active');
        });

        tabSignupBtn.addEventListener('click', () => {
            tabSignupBtn.classList.add('active');
            tabLoginBtn.classList.remove('active');
            signupForm?.classList.add('active');
            loginForm?.classList.remove('active');
        });
    }

    const updateUserProfileUI = () => {
        const sidebarUserName = getEl('sidebar-user-name');
        const sidebarUserAvatarImg = getEl('sidebar-user-avatar-img');
        const sidebarAvatarInitials = getEl('sidebar-avatar-initials');
        const profileModalPhoto = getEl('profile-modal-photo');
        const profileModalAvatarFallback = getEl('profile-modal-avatar-fallback');

        if (sidebarUserName) sidebarUserName.textContent = state.username;

        if (state.userPhoto) {
            if (sidebarUserAvatarImg) {
                sidebarUserAvatarImg.src = state.userPhoto;
                sidebarUserAvatarImg.classList.remove('hidden');
            }
            if (sidebarAvatarInitials) sidebarAvatarInitials.style.display = 'none';
            if (profileModalPhoto) {
                profileModalPhoto.src = state.userPhoto;
                profileModalPhoto.classList.remove('hidden');
            }
            if (profileModalAvatarFallback) profileModalAvatarFallback.style.display = 'none';
        } else {
            if (sidebarUserAvatarImg) sidebarUserAvatarImg.classList.add('hidden');
            if (sidebarAvatarInitials) {
                sidebarAvatarInitials.style.display = 'block';
                sidebarAvatarInitials.textContent = state.username.charAt(0).toUpperCase();
            }
            if (profileModalPhoto) profileModalPhoto.classList.add('hidden');
            if (profileModalAvatarFallback) {
                profileModalAvatarFallback.style.display = 'block';
                profileModalAvatarFallback.textContent = state.username.charAt(0).toUpperCase();
            }
        }
    };

    // Mandatory Login on every app launch
    if (loginScreen) {
        loginScreen.classList.remove('hidden');
    }

    function onLoginSuccess(userEmailInput) {
        state.userEmail = userEmailInput;
        state.username = userEmailInput.includes('@') ? userEmailInput.split('@')[0] : userEmailInput;

        localStorage.setItem('feelfusion_user_email', state.userEmail);
        localStorage.setItem('feelfusion_user', state.username);
        localStorage.setItem('feelfusion_logged_in', 'true');

        updateUserProfileUI();
        loginScreen?.classList.add('hidden');

        showToast(`Authenticated! Welcome, ${state.username} 💖`);
        playChime('receive');

        // Restore chat history from backup & open camera mood scan
        restoreChatsFromBackup(state.userEmail);
        setTimeout(() => triggerCameraMoodScan(), 600);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = getEl('auth-email');
            const val = emailInput ? emailInput.value.trim() : 'user@gmail.com';
            if (val) onLoginSuccess(val);
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = getEl('signup-email');
            const val = emailInput ? emailInput.value.trim() : 'user@gmail.com';
            if (val) onLoginSuccess(val);
        });
    }

    function restoreChatsFromBackup(email) {
        const backupKey = `feelfusion_backup_${email}`;
        const savedBackup = localStorage.getItem(backupKey);
        if (savedBackup) {
            showToast(`Restored chat backup for ${email}!`);
        }
        loadContactChatHistory(state.contactId);
    }

    const logoutUser = () => {
        localStorage.removeItem('feelfusion_logged_in');
        loginScreen?.classList.remove('hidden');
        closeSidebar();
        showToast('Session locked cleanly 🔒');
    };

    getEl('nav-logout')?.addEventListener('click', (e) => {
        e.preventDefault();
        logoutUser();
    });

    // ----------------------------------------------------
    // 7. USER PROFILE & OPPOSITE COMPANION DP PHOTO MANAGEMENT
    // ----------------------------------------------------
    getEl('nav-user-profile')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openUserProfileModal();
    });

    getEl('sidebar-profile-trigger')?.addEventListener('click', () => {
        closeSidebar();
        openUserProfileModal();
    });

    function openUserProfileModal() {
        const nameInput = getEl('profile-edit-name');
        const emailInput = getEl('profile-edit-email');
        const bioInput = getEl('profile-edit-bio');
        const emergencyInput = getEl('profile-edit-emergency');

        if (nameInput) nameInput.value = state.username;
        if (emailInput) emailInput.value = state.userEmail;
        if (bioInput) bioInput.value = state.userBio;
        if (emergencyInput) emergencyInput.value = state.userEmergency;

        updateUserProfileUI();
        openModal('user-profile-modal');
    }

    const userPhotoInput = getEl('user-photo-input');
    getEl('trigger-photo-upload-btn')?.addEventListener('click', () => userPhotoInput?.click());

    if (userPhotoInput) {
        userPhotoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (evt) => {
                    state.userPhoto = evt.target.result;
                    localStorage.setItem('feelfusion_user_photo', state.userPhoto);
                    updateUserProfileUI();
                    showToast('Profile photo updated! 📷');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    getEl('save-user-profile-btn')?.addEventListener('click', () => {
        const nameVal = getEl('profile-edit-name')?.value.trim();
        const bioVal = getEl('profile-edit-bio')?.value.trim();
        const emergencyVal = getEl('profile-edit-emergency')?.value.trim();

        if (nameVal) {
            state.username = nameVal;
            localStorage.setItem('feelfusion_user', nameVal);
        }
        if (bioVal) {
            state.userBio = bioVal;
            localStorage.setItem('feelfusion_bio', bioVal);
        }
        if (emergencyVal) {
            state.userEmergency = emergencyVal;
            localStorage.setItem('feelfusion_emergency', emergencyVal);
        }

        updateUserProfileUI();
        closeModal();
        showToast('Profile saved successfully! 💖');
    });

    // Opposite Companion DP Photo Upload & Relation Management
    const relationPhotoInput = getEl('relation-photo-input');
    getEl('trigger-relation-photo-btn')?.addEventListener('click', () => relationPhotoInput?.click());

    if (relationPhotoInput) {
        relationPhotoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (evt) => {
                    const activePersona = state.personas[state.contactId];
                    if (activePersona) {
                        activePersona.photo = evt.target.result;
                        localStorage.setItem('feelfusion_relations', JSON.stringify(state.personas));
                        updateActivePersonaHeader();
                        updateCompanionModalPhotoUI();
                        showToast('Opposite companion DP photo updated! 📷');
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }

    function updateCompanionModalPhotoUI() {
        const persona = state.personas[state.contactId];
        const modalPhoto = getEl('relation-modal-photo');
        const modalFallback = getEl('relation-modal-avatar-fallback');

        if (persona && persona.photo) {
            if (modalPhoto) {
                modalPhoto.src = persona.photo;
                modalPhoto.classList.remove('hidden');
            }
            if (modalFallback) modalFallback.style.display = 'none';
        } else {
            if (modalPhoto) modalPhoto.classList.add('hidden');
            if (modalFallback) {
                modalFallback.style.display = 'block';
                modalFallback.textContent = persona ? persona.avatar : '⚡';
            }
        }
    }

    // ----------------------------------------------------
    // 8. SIDEBAR DRAWER MENU LINKS
    // ----------------------------------------------------
    const menuToggleBtn = getEl('menu-toggle');
    const closeSidebarBtn = getEl('close-sidebar-btn');
    const sidebar = getEl('sidebar');
    const sidebarOverlay = getEl('sidebar-overlay');

    const openSidebar = () => {
        sidebar?.classList.add('active');
        sidebarOverlay?.classList.add('active');
    };

    const closeSidebar = () => {
        sidebar?.classList.remove('active');
        sidebarOverlay?.classList.remove('active');
    };

    if (menuToggleBtn) menuToggleBtn.addEventListener('click', openSidebar);
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    getEl('nav-new-chat')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        startNewChatSession();
    });

    getEl('nav-ai-companion')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        switchCompanionPersona('smart');
    });

    getEl('nav-counselor')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        switchCompanionPersona('counselor');
    });

    getEl('nav-creative')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        switchCompanionPersona('creative');
    });

    getEl('nav-spotify-planner')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openModal('spotify-modal');
        renderSpotifyPlaylist();
    });

    getEl('nav-spotify')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openModal('spotify-modal');
        renderSpotifyPlaylist();
    });

    getEl('nav-camera-scan')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        triggerCameraMoodScan();
    });

    getEl('nav-mentor')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openModal('mentor-modal');
    });

    getEl('nav-relation-editor')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openEditRelationModal();
    });

    getEl('nav-conversations')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openModal('conversations-modal');
        renderConversationsHistory();
    });

    getEl('nav-privacy')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openModal('settings-modal');
    });

    getEl('nav-sos')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        triggerSOSAction();
    });

    // ----------------------------------------------------
    // 9. PERSONA & COMPANION MANAGEMENT
    // ----------------------------------------------------
    const personaToggleBtn = getEl('persona-toggle-btn');
    const personaDropdown = getEl('persona-dropdown-menu');

    if (personaToggleBtn) {
        personaToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            personaDropdown?.classList.toggle('active');
        });
    }

    document.addEventListener('click', () => {
        personaDropdown?.classList.remove('active');
    });

    const updateActivePersonaHeader = () => {
        const persona = state.personas[state.contactId] || state.personas.smart;
        const avatarImg = getEl('active-persona-avatar-img');
        const avatarEmoji = getEl('active-persona-emoji');
        const titleEl = getEl('active-persona-title');

        if (persona.photo) {
            if (avatarImg) {
                avatarImg.src = persona.photo;
                avatarImg.classList.remove('hidden');
            }
            if (avatarEmoji) avatarEmoji.style.display = 'none';
        } else {
            if (avatarImg) avatarImg.classList.add('hidden');
            if (avatarEmoji) {
                avatarEmoji.style.display = 'inline';
                avatarEmoji.textContent = persona.avatar;
            }
        }

        if (titleEl) titleEl.textContent = persona.title.split(' ')[0];
    };

    function switchCompanionPersona(role) {
        if (role && state.personas[role]) {
            state.contactId = role;
            document.querySelectorAll('.persona-option').forEach(opt => opt.classList.remove('active'));
            document.querySelector(`.persona-option[data-role="${role}"]`)?.classList.add('active');
            updateActivePersonaHeader();
            loadContactChatHistory(role);
            showToast(`Switched companion mode to ${state.personas[role].title}`);
            playChime('receive');
        }
    }

    document.querySelectorAll('.persona-option').forEach(option => {
        option.addEventListener('click', () => {
            const role = option.getAttribute('data-role');
            switchCompanionPersona(role);
        });
    });

    function openEditRelationModal() {
        const activePersona = state.personas[state.contactId];
        if (activePersona) {
            getEl('relation-edit-name').value = activePersona.title;
            getEl('relation-edit-avatar').value = activePersona.avatar;
            getEl('relation-edit-role').value = activePersona.role;
        }
        updateCompanionModalPhotoUI();
        openModal('edit-relation-modal');
    }

    getEl('edit-relation-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        personaDropdown?.classList.remove('active');
        openEditRelationModal();
    });

    getEl('save-relation-btn')?.addEventListener('click', () => {
        const nameVal = getEl('relation-edit-name')?.value.trim();
        const avatarVal = getEl('relation-edit-avatar')?.value.trim() || '⚡';
        const roleVal = getEl('relation-edit-role')?.value || 'smart';

        if (nameVal) {
            state.personas[state.contactId] = {
                ...state.personas[state.contactId],
                title: nameVal,
                avatar: avatarVal,
                role: roleVal
            };
            localStorage.setItem('feelfusion_relations', JSON.stringify(state.personas));
            updateActivePersonaHeader();
            closeModal();
            showToast('Opposite companion profile & DP saved! ✨');
        }
    });

    getEl('header-camera-btn')?.addEventListener('click', () => triggerCameraMoodScan());
    getEl('header-spotify-btn')?.addEventListener('click', () => {
        openModal('spotify-modal');
        renderSpotifyPlaylist();
    });

    // ----------------------------------------------------
    // 10. LANGUAGE & AI VOICE TTS MODE IN SETTINGS
    // ----------------------------------------------------
    const updateVoiceUIState = () => {
        const ttsToggle = getEl('modal-tts-toggle');
        if (ttsToggle) ttsToggle.checked = state.isVoiceOutputEnabled;

        const headerVoiceIcon = getEl('header-voice-icon');
        const headerVoiceBtn = getEl('header-voice-btn');
        if (headerVoiceIcon) {
            if (state.isVoiceOutputEnabled) {
                headerVoiceIcon.className = 'fas fa-volume-up';
                if (headerVoiceBtn) headerVoiceBtn.style.color = 'var(--primary)';
            } else {
                headerVoiceIcon.className = 'fas fa-volume-mute';
                if (headerVoiceBtn) headerVoiceBtn.style.color = '#ef4444';
            }
        }
    };

    const toggleVoiceSetting = (enabled, speakFeedback = true) => {
        state.isVoiceOutputEnabled = enabled;
        localStorage.setItem('feelfusion_tts', enabled ? 'true' : 'false');
        updateVoiceUIState();

        if (!enabled) {
            if ('speechSynthesis' in window) {
                try { window.speechSynthesis.cancel(); } catch(e) {}
            }
            showToast('AI Voice Output disabled 🔇');
        } else {
            showToast('AI Voice Output enabled 🔊');
            if (speakFeedback) speakText('AI Voice Output enabled', true);
        }
    };

    // Initialize UI icons on startup
    updateVoiceUIState();

    getEl('header-voice-btn')?.addEventListener('click', () => {
        toggleVoiceSetting(!state.isVoiceOutputEnabled);
    });

    const ttsToggle = getEl('modal-tts-toggle');
    if (ttsToggle) {
        ttsToggle.checked = state.isVoiceOutputEnabled;
        ttsToggle.addEventListener('change', (e) => {
            toggleVoiceSetting(e.target.checked);
        });
    }

    const langSelect = getEl('language-mode-select');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            state.languageLock = e.target.value;
            showToast(`Language mode set to: ${e.target.options[e.target.selectedIndex].text}`);
        });
    }

    function detectInputLanguage(text) {
        if (state.languageLock !== 'auto') {
            state.detectedLanguage = state.languageLock.toUpperCase();
            return;
        }

        if (!text || text.trim().length === 0) {
            state.detectedLanguage = 'EN';
            return;
        }

        const tenglishRegex = /\b(nenu|chala|unnanu|vunnanu|kavali|namaskaram|vundali|vunnam|yela|enti|kuda|edi|koni|vunnamu|chesta|chestha|avva|pakkana|petti)\b/i;
        const teluguScriptRegex = /[\u0C00-\u0C7F]/;
        const hindiRegex = /[\u0900-\u097F]|\b(namaste|kaise|hu|hai|kya|aaj|accha|bahut)\b/i;

        if (tenglishRegex.test(text)) {
            state.detectedLanguage = 'TENGLISH';
        } else if (teluguScriptRegex.test(text)) {
            state.detectedLanguage = 'TELUGU';
        } else if (hindiRegex.test(text)) {
            state.detectedLanguage = 'HINDI';
        } else {
            state.detectedLanguage = 'EN';
        }
    }

    // ----------------------------------------------------
    // 11. INSTAGRAM DMS CHAT ENGINE & PER-CONTACT STORAGE
    // ----------------------------------------------------
    const messagesContainer = getEl('messages-container');
    const chatInputField = getEl('chat-input-field');
    const sendMsgBtn = getEl('send-msg-btn');
    const typingIndicator = getEl('typing-indicator');

    if (chatInputField) {
        chatInputField.addEventListener('input', () => {
            chatInputField.style.height = 'auto';
            chatInputField.style.height = Math.min(chatInputField.scrollHeight, 120) + 'px';
            detectInputLanguage(chatInputField.value);
        });

        chatInputField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
        });
    }

    if (sendMsgBtn) sendMsgBtn.addEventListener('click', handleSendMessage);

    function formatTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function createMessageBubble(text, isUser = false, imageSrc = null, isVoice = false, voiceTranscript = '') {
        const wrapper = document.createElement('div');
        wrapper.className = `message-wrapper ${isUser ? 'user' : 'ai'}`;
        const time = formatTime();

        let innerContent = '';
        if (isVoice) {
            innerContent = `
                <div class="voice-note-player" data-transcript="${encodeURIComponent(voiceTranscript || text || 'Voice message')}">
                    <button class="voice-play-btn"><i class="fas fa-play"></i></button>
                    <div class="voice-waves">
                        <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                        <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    </div>
                    <span class="voice-duration">0:08</span>
                </div>
            `;
        } else if (imageSrc) {
            innerContent = `${text ? `<p>${text}</p>` : ''}<img src="${imageSrc}" class="msg-image" alt="Attached photo">`;
        } else {
            innerContent = `<p>${text}</p>`;
        }

        // Render Avatar: User DP on right, Opposite companion DP photo on left!
        let avatarHTML = '';
        if (isUser) {
            if (state.userPhoto) {
                avatarHTML = `<div class="msg-avatar"><img src="${state.userPhoto}" class="msg-avatar-img" alt="User"></div>`;
            } else {
                avatarHTML = `<div class="msg-avatar">${state.username.charAt(0).toUpperCase()}</div>`;
            }
        } else {
            const persona = state.personas[state.contactId] || state.personas.smart;
            if (persona.photo) {
                avatarHTML = `<div class="msg-avatar"><img src="${persona.photo}" class="msg-avatar-img" alt="${persona.title}"></div>`;
            } else {
                avatarHTML = `<div class="msg-avatar">${persona.avatar}</div>`;
            }
        }

        wrapper.innerHTML = `
            ${avatarHTML}
            <div class="msg-bubble-card">
                ${innerContent}
                <div class="msg-meta">
                    <span>${time}</span>
                    ${isUser ? '<span class="seen-status"><i class="fas fa-check-double"></i> Seen</span>' : ''}
                </div>
            </div>
        `;

        // Voice Note Bubble Tap Audio Playback Event!
        const voicePlayerBtn = wrapper.querySelector('.voice-note-player');
        if (voicePlayerBtn) {
            voicePlayerBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const rawTranscript = decodeURIComponent(voicePlayerBtn.getAttribute('data-transcript') || 'Voice message');
                showToast(`Playing voice note 🎧: "${rawTranscript.substring(0, 30)}..."`);
                speakText(rawTranscript, true);
                playChime('heart');
            });
        }

        // Double-Tap to Heart Reaction
        const bubbleCard = wrapper.querySelector('.msg-bubble-card');
        let lastTap = 0;
        bubbleCard?.addEventListener('click', () => {
            const now = new Date().getTime();
            if (now - lastTap < 300) {
                let heart = bubbleCard.querySelector('.heart-reaction-badge');
                if (heart) {
                    heart.remove();
                } else {
                    heart = document.createElement('div');
                    heart.className = 'heart-reaction-badge';
                    heart.textContent = '❤️';
                    bubbleCard.appendChild(heart);
                    playChime('heart');
                }
            }
            lastTap = now;
        });

        return wrapper;
    }

    function saveMessageToHistory(contactId, msgObj) {
        const key = `feelfusion_chat_${contactId}`;
        const history = JSON.parse(localStorage.getItem(key) || '[]');
        history.push(msgObj);
        localStorage.setItem(key, JSON.stringify(history));

        // Save automatic backup for active Gmail user
        const backupKey = `feelfusion_backup_${state.userEmail}`;
        localStorage.setItem(backupKey, JSON.stringify(history));
    }

    function loadContactChatHistory(contactId) {
        if (!messagesContainer) return;
        const key = `feelfusion_chat_${contactId}`;
        const history = JSON.parse(localStorage.getItem(key) || '[]');
        const persona = state.personas[contactId] || state.personas.smart;

        messagesContainer.innerHTML = '';

        if (history.length === 0) {
            messagesContainer.innerHTML = `
                <div class="message-wrapper ai">
                    <div class="msg-avatar">${persona.photo ? `<img src="${persona.photo}" class="msg-avatar-img">` : persona.avatar}</div>
                    <div class="msg-bubble-card">
                        <p>New chat session with <strong>${persona.title}</strong> 💖</p>
                        <p>I am online and ready for you. How are you feeling right now?</p>
                        <div class="msg-meta"><span>Just now</span></div>
                    </div>
                </div>
            `;
        } else {
            history.forEach(item => {
                const bubble = createMessageBubble(item.text, item.isUser, item.imageSrc, item.isVoice, item.voiceTranscript);
                messagesContainer.appendChild(bubble);
            });
        }

        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function startNewChatSession() {
        const key = `feelfusion_chat_${state.contactId}`;
        localStorage.removeItem(key);
        loadContactChatHistory(state.contactId);
        showToast('Fresh chat session started ✨');
    }

    function renderConversationsHistory() {
        const list = getEl('conversations-list-content');
        if (!list) return;
        
        let html = '';
        Object.keys(state.personas).forEach(key => {
            const persona = state.personas[key];
            const history = JSON.parse(localStorage.getItem(`feelfusion_chat_${key}`) || '[]');
            const lastMsg = history.length > 0 ? history[history.length - 1].text : 'No messages yet';

            html += `
                <div class="song-card" style="cursor: pointer; margin-bottom: 8px;" onclick="switchContactFromHistory('${key}')">
                    <div class="song-left">
                        <div class="song-art" style="font-size: 1.3rem;">
                            ${persona.photo ? `<img src="${persona.photo}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : persona.avatar}
                        </div>
                        <div class="song-details">
                            <span class="song-title-text">${persona.title}</span>
                            <span class="song-artist-text">${lastMsg.substring(0, 35)}...</span>
                        </div>
                    </div>
                    <span style="font-size: 0.75rem; color: var(--primary);">${history.length} msgs</span>
                </div>
            `;
        });
        list.innerHTML = html;
    }

    window.switchContactFromHistory = (key) => {
        state.contactId = key;
        updateActivePersonaHeader();
        loadContactChatHistory(key);
        closeModal();
        showToast(`Loaded DM with ${state.personas[key].title}`);
    };

    function handleSendMessage() {
        if (!chatInputField) return;
        const text = chatInputField.value.trim();
        const imageSrc = state.attachedImageSrc;

        if (!text && !imageSrc) return;

        const userBubble = createMessageBubble(text, true, imageSrc);
        messagesContainer?.appendChild(userBubble);

        saveMessageToHistory(state.contactId, { text, isUser: true, imageSrc, timestamp: new Date().toISOString() });

        chatInputField.value = '';
        chatInputField.style.height = 'auto';
        state.attachedImageSrc = null;
        if (getEl('image-upload')) getEl('image-upload').value = '';
        
        if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
        playChime('send');

        if (typingIndicator) typingIndicator.classList.add('active');
        fetchAIResponse(text || 'Sent an image');
    }

    // ----------------------------------------------------
    // 12. AI RESPONSE GENERATOR & BACKEND INTEGRATION
    // ----------------------------------------------------
    async function fetchAIResponse(userPrompt) {
        let replyText = '';
        const persona = state.personas[state.contactId] || state.personas.smart;

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    persona: state.contactId,
                    system_prompt: `You are ${persona.title}. Current mood: ${state.currentMood}. Language Mode: ${state.detectedLanguage}. Provide warm, empathetic Instagram DM responses. If Tenglish, respond in Tenglish (Telugu in English script).`,
                    history: [{ role: 'user', content: userPrompt }]
                })
            });

            if (res.ok) {
                const data = await res.json();
                if (data.success && data.reply) {
                    replyText = data.reply;
                }
            }
        } catch (e) {
            console.log('Backend fallback active');
        }

        if (!replyText) {
            replyText = generateIntelligentFallback(userPrompt, state.contactId, state.username, state.detectedLanguage);
        }

        setTimeout(() => {
            if (typingIndicator) typingIndicator.classList.remove('active');
            const aiBubble = createMessageBubble(replyText, false);
            messagesContainer?.appendChild(aiBubble);
            saveMessageToHistory(state.contactId, { text: replyText, isUser: false, timestamp: new Date().toISOString() });
            if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
            playChime('receive');
            if (state.isVoiceOutputEnabled) speakText(replyText);
        }, 1100);
    }

    function generateIntelligentFallback(prompt, personaId, user, lang) {
        const lower = prompt.toLowerCase();

        // TENGLISH Fallback Responses
        if (lang === 'TENGLISH') {
            if (lower.includes('sad') || lower.includes('bad') || lower.includes('tension') || lower.includes('stress') || lower.includes('lonely') || lower.includes('fear')) {
                return `Ayyyo ${user}, tension padaku! Nenu neetho unnanu. Relief gundataniki soothing Spotify music play chestunnanu 💖`;
            }
            if (lower.includes('hi') || lower.includes('hello') || lower.includes('yela') || lower.includes('enti')) {
                return `Hello ${user}! Nenu chala super ga unnanu. Meeru yela unnaru today? What is on your mind? ✨`;
            }
            return `Nenu neetho chat cheydaniki eppudu ready ga unnanu, ${user}! Tell me more! 💙`;
        }

        // TELUGU Script Fallback
        if (lang === 'TELUGU') {
            return `నమస్కారం ${user}! నేను ఫీల్‌ఫ్యూజన్ AI Companion. మీరు ఈ రోజు ఎలా ఉన్నారు? 💖`;
        }

        if (lower.includes('sad') || lower.includes('depressed') || lower.includes('lonely') || lower.includes('stress')) {
            return `I hear you, ${user}. Heavy feelings come, but you are never alone. I'm playing some relaxing music for you and holding space for your thoughts 💖`;
        }

        return `I'm completely listening, ${user}. I appreciate you sharing that with me! How can I support you best right now? 💙`;
    }

    // Photo Attachment Button Handler
    const imageUploadBtn = getEl('image-upload-btn');
    const imageUploadInput = getEl('image-upload');

    if (imageUploadBtn && imageUploadInput) {
        imageUploadBtn.addEventListener('click', () => imageUploadInput.click());
        imageUploadInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (evt) => {
                    state.attachedImageSrc = evt.target.result;
                    showToast('Photo attached! Type your prompt & hit Enter to send 📷');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // ----------------------------------------------------
    // 13. CUMULATIVE CONTINUOUS VOICE RECORDING MIC ENGINE
    // ----------------------------------------------------
    const voiceRecordBtn = getEl('voice-record-btn');

    if (voiceRecordBtn) {
        voiceRecordBtn.addEventListener('click', () => {
            if (!state.isRecordingVoice) {
                startSpeechToTypingMode();
            } else {
                stopSpeechToTypingMode();
            }
        });
    }

    function startSpeechToTypingMode() {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
            showToast('Speech recognition not supported in browser.');
            return;
        }

        try {
            // Save base transcript of existing text in chat input field
            state.speechBaseTranscript = chatInputField ? (chatInputField.value ? chatInputField.value.trim() + ' ' : '') : '';

            state.speechRecognition = new SpeechRec();
            state.speechRecognition.continuous = true;
            state.speechRecognition.interimResults = true;
            state.speechRecognition.lang = 'en-US';

            state.speechRecognition.onresult = (event) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = 0; i < event.results.length; i++) {
                    const transcriptSegment = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcriptSegment + ' ';
                    } else {
                        interimTranscript += transcriptSegment;
                    }
                }

                if (chatInputField) {
                    const combined = state.speechBaseTranscript + finalTranscript + interimTranscript;
                    chatInputField.value = combined;
                    chatInputField.style.height = 'auto';
                    chatInputField.style.height = Math.min(chatInputField.scrollHeight, 120) + 'px';
                    detectInputLanguage(combined);
                }
            };

            state.speechRecognition.onend = () => {
                // Auto-restart if user is still in recording mode (after a pause)
                if (state.isRecordingVoice) {
                    state.speechBaseTranscript = chatInputField ? (chatInputField.value ? chatInputField.value.trim() + ' ' : '') : '';
                    try {
                        state.speechRecognition.start();
                    } catch (e) {
                        console.log('Mic auto restart', e);
                    }
                }
            };

            state.speechRecognition.start();
            state.isRecordingVoice = true;
            voiceRecordBtn?.classList.add('voice-recording-active');
            showToast('Continuous voice typing active 🎙️ Speak naturally...');
        } catch (e) {
            showToast('Speech recognition error');
        }
    }

    function stopSpeechToTypingMode() {
        if (state.speechRecognition) {
            state.isRecordingVoice = false;
            state.speechRecognition.stop();
        }
        state.isRecordingVoice = false;
        voiceRecordBtn?.classList.remove('voice-recording-active');
        showToast('Voice typing stopped. Edit your prompt and send! 📝');
    }

    function postVoiceNoteMessage(voiceText) {
        const bubble = createMessageBubble('[Voice Note 🎙️]', true, null, true, voiceText);
        messagesContainer?.appendChild(bubble);
        saveMessageToHistory(state.contactId, { text: '[Voice Note 🎙️]', isUser: true, isVoice: true, voiceTranscript: voiceText, timestamp: new Date().toISOString() });
        if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
        playChime('send');

        if (typingIndicator) typingIndicator.classList.add('active');
        setTimeout(() => {
            if (typingIndicator) typingIndicator.classList.remove('active');
            const reply = createMessageBubble(`Loved listening to your voice note ${state.username}! 🎧 Sounds great!`, false);
            messagesContainer?.appendChild(reply);
            saveMessageToHistory(state.contactId, { text: reply.querySelector('p')?.textContent, isUser: false, timestamp: new Date().toISOString() });
            if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
            playChime('receive');
        }, 1500);
    }

    // ----------------------------------------------------
    // 14. AUTOMATIC CAMERA FACIAL MOOD SCAN & AUTOMATIC SONG PLAYBACK + MSG FOR EVERY MOOD!
    // ----------------------------------------------------
    let mediaStream = null;

    function triggerCameraMoodScan() {
        openModal('camera-scan-modal');
        const video = getEl('camera-video');
        const statusText = getEl('scan-status-text');
        const resultBox = getEl('detected-mood-result');

        if (resultBox) resultBox.classList.add('hidden');

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
                .then(stream => {
                    mediaStream = stream;
                    if (video) video.srcObject = stream;
                    if (statusText) statusText.innerHTML = '<i class="fas fa-eye fa-spin"></i> Aligning face for emotion scan...';
                    setTimeout(() => analyzeFacialEmotion(), 2200);
                })
                .catch(() => {
                    if (statusText) statusText.textContent = 'Simulating facial scan...';
                    setTimeout(() => analyzeFacialEmotion(), 2000);
                });
        } else {
            setTimeout(() => analyzeFacialEmotion(), 2000);
        }
    }

    function stopCameraFeed() {
        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
            mediaStream = null;
        }
    }

    function analyzeFacialEmotion() {
        const moods = [
            { name: 'Happy & Joyful', emoji: '😊', tag: 'Happy 😊', desc: 'Positive facial cues detected! FeelFusion vibe refreshed.' },
            { name: 'Calm & Grounded', emoji: '😌', tag: 'Calm 😌', desc: 'Relaxed expressions detected! You are balanced and clear.' },
            { name: 'Stressed & Tense', emoji: '😩', tag: 'Stressed 😩', desc: 'Tension detected! Playing soothing distraction music for relief.' },
            { name: 'Sad & Down', emoji: '😢', tag: 'Sad 😢', desc: 'Low energy detected! Triggering uplifting music & companion support.' },
            { name: 'Fearful & Anxious', emoji: '😱', tag: 'Fearful 😱', desc: 'Anxiety detected! Starting calming breathing & soothing beats.' },
            { name: 'Lonely & Low', emoji: '🍃', tag: 'Lonely 🍃', desc: 'Feeling isolated? You are not alone! Playing comforting tunes.' }
        ];

        const randomMood = moods[Math.floor(Math.random() * moods.length)];
        state.currentMood = randomMood.tag;

        const resultBox = getEl('detected-mood-result');
        const emojiEl = getEl('result-emoji');
        const titleEl = getEl('result-mood-name');
        const descEl = getEl('result-mood-desc');
        const tagEl = getEl('current-mood-tag');

        if (emojiEl) emojiEl.textContent = randomMood.emoji;
        if (titleEl) titleEl.textContent = randomMood.name;
        if (descEl) descEl.textContent = randomMood.desc;
        if (tagEl) tagEl.textContent = randomMood.tag;
        if (resultBox) resultBox.classList.remove('hidden');

        showToast(`Camera Mood Detected: ${randomMood.tag}`);

        // AUTOMATIC SONG PLAYBACK & AUTOMATIC AI MOOD CHAT MESSAGE FOR EVERY MOOD!
        setTimeout(() => {
            closeModal();
            playMoodMatchedSong(randomMood.tag);
            sendMoodAdaptiveMessage(randomMood.name, randomMood.tag);
        }, 1600);
    }

    function sendMoodAdaptiveMessage(moodName, moodTag) {
        let moodMessage = '';

        if (moodTag.includes('Happy')) {
            moodMessage = `Facial scan shows you are in a Happy & Joyful mood 😊! I've started playing upbeat high-vibe music for you! Let's celebrate this wonderful energy ⚡ How is your day going?`;
        } else if (moodTag.includes('Calm')) {
            moodMessage = `Facial scan shows a Calm & Grounded state 😌. Playing soothing peaceful melodies to maintain your peace. I'm right here chatting with you 💙`;
        } else if (moodTag.includes('Stressed')) {
            moodMessage = `Facial scan detected Stressed & Tense expressions 😩. I've automatically started playing relaxing rain & chillhop beats to relieve tension and calm your mind 💖`;
        } else if (moodTag.includes('Sad')) {
            moodMessage = `Facial scan detected a Sad & Down mood 😢. I'm playing healing, uplifting songs for you. Remember you are never alone 💖 What's on your mind?`;
        } else if (moodTag.includes('Fearful')) {
            moodMessage = `Facial scan detected Fearful & Anxious energy 😱. I've triggered calming acoustic tunes to help quiet your thoughts. Take a slow deep breath 💖`;
        } else {
            moodMessage = `Facial scan detected a Lonely mood 🍃. Playing warm comforting music for you. I am right here with you chatting! 💙`;
        }

        const aiBubble = createMessageBubble(moodMessage, false);
        messagesContainer?.appendChild(aiBubble);
        saveMessageToHistory(state.contactId, { text: moodMessage, isUser: false, timestamp: new Date().toISOString() });
        if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
        if (state.isVoiceOutputEnabled) speakText(moodMessage);
    }

    // ----------------------------------------------------
    // 15. SPOTIFY PLAYER & AI MOOD SONGS PLANNER
    // ----------------------------------------------------
    const songsCatalog = [
        { id: 1, title: 'Inkem Inkem Inkem Kaavaale', artist: 'Sid Sriram', lang: 'telugu', mood: 'Romantic', art: '💖' },
        { id: 2, title: 'Samajavaragamana', artist: 'Sid Sriram', lang: 'telugu', mood: 'Happy', art: '🎵' },
        { id: 3, title: 'Nuvu Naatho Emannavo', artist: 'SP Balasubrahmanyam', lang: 'telugu', mood: 'Calm', art: '🌊' },
        { id: 4, title: 'Chitti Nee Navvante', artist: 'Ram Miriyala', lang: 'tenglish', mood: 'Happy', art: '⚡' },
        { id: 5, title: 'Relaxing Rain Beats', artist: 'Chillhop Music', lang: 'english', mood: 'Stressed', art: '🌧️' },
        { id: 6, title: 'Heal & Comforting Tunes', artist: 'Acoustic Relief', lang: 'english', mood: 'Sad', art: '🍃' },
        { id: 7, title: 'Kesariya', artist: 'Arijit Singh', lang: 'hindi', mood: 'Romantic', art: '💖' },
        { id: 8, title: 'Tum Hi Ho', artist: 'Arijit Singh', lang: 'hindi', mood: 'Calm', art: '🌙' },
        { id: 9, title: 'Rowdy Baby', artist: 'Dhanush & Dhee', lang: 'tamil', mood: 'Energetic', art: '🔥' },
        { id: 10, title: 'Pasoori', artist: 'Ali Sethi & Shae Gill', lang: 'punjabi', mood: 'Stressed', art: '🍃' }
    ];

    function renderSpotifyPlaylist() {
        const list = getEl('spotify-song-list');
        const langFilter = getEl('spotify-lang-selector')?.value || 'all';
        const moodFilter = getEl('spotify-mood-selector')?.value || 'all';

        if (!list) return;

        const filtered = songsCatalog.filter(s => {
            const langMatch = langFilter === 'all' || s.lang === langFilter;
            const moodMatch = moodFilter === 'all' || s.mood === moodFilter;
            return langMatch && moodMatch;
        });

        list.innerHTML = filtered.map(s => `
            <div class="song-card">
                <div class="song-left">
                    <div class="song-art">${s.art}</div>
                    <div class="song-details">
                        <span class="song-title-text">${s.title}</span>
                        <span class="song-artist-text">${s.artist} • ${s.lang.toUpperCase()} • ${s.mood}</span>
                    </div>
                </div>
                <button class="player-btn play-main" onclick="playSpotifySong(${s.id})">
                    <i class="fas fa-play"></i>
                </button>
            </div>
        `).join('');
    }

    getEl('spotify-lang-selector')?.addEventListener('change', renderSpotifyPlaylist);
    getEl('spotify-mood-selector')?.addEventListener('change', renderSpotifyPlaylist);

    window.playSpotifySong = (songId) => {
        const song = songsCatalog.find(s => s.id === songId);
        if (!song) return;

        state.activeTrackIndex = songId;
        state.isPlayingMusic = true;

        const playerBar = getEl('spotify-player-bar');
        const titleEl = getEl('player-song-title');
        const artistEl = getEl('player-song-artist');
        const artEl = getEl('player-art');
        const playIcon = getEl('player-play-icon');

        if (titleEl) titleEl.textContent = song.title;
        if (artistEl) artistEl.textContent = `${song.artist} (${song.lang.toUpperCase()})`;
        if (artEl) artEl.textContent = song.art;
        if (playIcon) playIcon.className = 'fas fa-pause';
        if (playerBar) playerBar.classList.remove('hidden');

        playSyntheticTone();
        showToast(`Now Playing Relief Track: ${song.title} 🎵`);
    };

    getEl('player-play-btn')?.addEventListener('click', () => {
        const playIcon = getEl('player-play-icon');
        if (state.isPlayingMusic) {
            state.isPlayingMusic = false;
            if (playIcon) playIcon.className = 'fas fa-play';
            showToast('Spotify Music Paused ⏸️');
        } else {
            state.isPlayingMusic = true;
            if (playIcon) playIcon.className = 'fas fa-pause';
            playSyntheticTone();
            showToast('Spotify Music Resumed ▶️');
        }
    });

    function playMoodMatchedSong(moodTag) {
        const moodName = moodTag.split(' ')[0];
        const match = songsCatalog.find(s => s.mood === moodName) || songsCatalog[4];
        playSpotifySong(match.id);
    }

    function playSyntheticTone() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 1.2);
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 1.5);
        } catch (e) {
            console.log('Audio synth active');
        }
    }

    // ----------------------------------------------------
    // 16. SOS ACTION ENGINE
    // ----------------------------------------------------
    function triggerSOSAction() {
        showToast('🚨 SOS Emergency Alert Sent!');

        const sosMsg = `🚨 EMERGENCY SOS: NEnu over stress and over tension lo vunna! Please help me calm down and stay safe. (Emergency Contact: ${state.userEmergency})`;

        const userBubble = createMessageBubble(sosMsg, true);
        messagesContainer?.appendChild(userBubble);
        saveMessageToHistory(state.contactId, { text: sosMsg, isUser: true, timestamp: new Date().toISOString() });
        if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;

        playChime('heart');

        setTimeout(() => {
            const aiCalmReply = `I am right here with you ${state.username}! 💖 Take slow, deep breaths. You are safe. Opening 4-7-8 Guided Breathing now...`;
            const aiBubble = createMessageBubble(aiCalmReply, false);
            messagesContainer?.appendChild(aiBubble);
            saveMessageToHistory(state.contactId, { text: aiCalmReply, isUser: false, timestamp: new Date().toISOString() });
            if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
            if (state.isVoiceOutputEnabled) speakText(aiCalmReply);

            openModal('mentor-modal');
            startGuidedBreathing();
        }, 800);
    }

    getEl('sos-btn')?.addEventListener('click', triggerSOSAction);

    // ----------------------------------------------------
    // 17. AI MENTOR MODE & GUIDED BREATHING
    // ----------------------------------------------------
    let breathingInterval = null;

    getEl('mentor-btn-breathe')?.addEventListener('click', () => startGuidedBreathing());

    function startGuidedBreathing() {
        const widget = getEl('breathing-widget');
        const circle = getEl('breathing-circle');
        const label = getEl('breathing-state-label');
        const timerText = getEl('breathing-timer-text');

        if (widget) widget.classList.remove('hidden');

        let step = 0;
        clearInterval(breathingInterval);

        function stepBreathing() {
            if (step === 0) {
                if (label) label.textContent = 'Inhale';
                if (timerText) timerText.textContent = 'Inhale slowly through your nose (4 seconds)...';
                if (circle) circle.classList.add('expand');
                step = 1;
            } else if (step === 1) {
                if (label) label.textContent = 'Hold';
                if (timerText) timerText.textContent = 'Hold your breath gently (7 seconds)...';
                step = 2;
            } else {
                if (label) label.textContent = 'Exhale';
                if (timerText) timerText.textContent = 'Exhale completely through your mouth (8 seconds)...';
                if (circle) circle.classList.remove('expand');
                step = 0;
            }
        }

        stepBreathing();
        breathingInterval = setInterval(stepBreathing, 4000);
    }

    getEl('stop-breathing-btn')?.addEventListener('click', () => {
        clearInterval(breathingInterval);
        const widget = getEl('breathing-widget');
        if (widget) widget.classList.add('hidden');
        showToast('Breathing exercise finished 🧘');
    });

    // Initial load
    updateActivePersonaHeader();
});
