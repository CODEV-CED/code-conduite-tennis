// Attend que le contenu de la page soit entièrement chargé avant d'exécuter le script
document.addEventListener('DOMContentLoaded', () => {

    // --- Gestion de la signature ---
    let isDrawing = false;
    let canvas = null;
    let ctx = null;

    // Fonction pour ouvrir une modale
    function openModal(modalId) {
        const modal = document.getElementById(modalId + 'Modal');
        if (modal) {
            modal.style.display = 'flex';
            modal.style.animation = 'fadeIn 0.3s ease';
        }
    }

    // Fonction pour fermer une modale
    function closeModal(modalId) {
        const modal = document.getElementById(modalId + 'Modal');
        if (modal) {
            modal.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
    }

    // Fonction pour ouvrir la modale de signature et initialiser le canvas
    function openSignatureModal() {
        openModal('signature');
        // On attend une fraction de seconde pour que la modale soit visible
        setTimeout(() => {
            canvas = document.getElementById('signatureCanvas');
            ctx = canvas.getContext('2d');
            setupSignatureCanvas();
        }, 100);
    }

    function setupSignatureCanvas() {
        if (!canvas) return;
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        canvas.addEventListener('mousedown', startDrawing);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseout', stopDrawing);

        // Support tactile
        canvas.addEventListener('touchstart', handleTouch, { passive: false });
        canvas.addEventListener('touchmove', handleTouch, { passive: false });
        canvas.addEventListener('touchend', stopDrawing);
    }

    function startDrawing(e) {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }

    function draw(e) {
        if (!isDrawing) return;
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
    }

    function stopDrawing() {
        isDrawing = false;
        ctx.beginPath();
    }

    function handleTouch(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 'mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        canvas.dispatchEvent(mouseEvent);
    }

    function clearSignature() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    // --- Fonctions des boutons principaux (inchangées) ---
    function openReportForm() {
        showNotification('Redirection vers le formulaire de signalement...', 'success');
    }

    function contactReferent() {
        const referentInfo = `
            📞 Contacts des référents :
            
            • Marie Dubois
              📧 marie.dubois@tennisclubdesloges.fr
            
            • Pierre Martin  
              📧 pierre.martin@tennisclubdesloges.fr
            
            ☎️ Tél : 01 39 73 XX XX
        `;
        showNotification('Informations affichées dans la console.', 'success');
        console.log(referentInfo);
    }
    
    function saveEngagement() {
        const name = document.getElementById('signerName').value;
        if (!name.trim()) {
            showNotification('Veuillez saisir votre nom et prénom', 'warning');
            return;
        }

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const hasSignature = Array.from(imageData.data).some(channel => channel !== 0);

        if (!hasSignature) {
            showNotification('Veuillez apposer votre signature', 'warning');
            return;
        }

        showNotification(`Merci ${name} ! Votre engagement a été enregistré. 🎾`, 'success');
        closeModal('signature');
    }
    
    // --- Fonction de notification (inchangée) ---
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-xl shadow-lg z-50 transform translate-x-full transition-transform duration-300 ${
            type === 'success' ? 'bg-green-500 text-white' : 'bg-yellow-500 text-black'
        }`;
        notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} mr-2"></i>${message}`;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        setTimeout(() => {
            notification.style.transform = 'translateX(200%)';
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }

    // --- Gestion de l'accordéon ---
    function toggleAccordion(id) {
        const content = document.getElementById(id + '-content');
        const button = document.getElementById(id + '-btn');
        
        content.classList.toggle('expanded');
        button.classList.toggle('rotated');
        
        const card = content.closest('.value-card');
        card.classList.add('glow-effect');
        setTimeout(() => card.classList.remove('glow-effect'), 1000);
    }


    // --- AJOUT DES ÉCOUTEURS D'ÉVÉNEMENTS ---

    // Boutons de la section "Signalement"
    document.getElementById('open-report-btn').addEventListener('click', openReportForm);
    document.getElementById('contact-referent-btn').addEventListener('click', contactReferent);

    // Bouton principal "Je m'engage" pour ouvrir la modale de signature
    document.getElementById('open-signature-modal-btn').addEventListener('click', openSignatureModal);

    // Boutons dans la modale de signature
    document.getElementById('clear-signature-btn').addEventListener('click', clearSignature);
    document.getElementById('save-engagement-btn').addEventListener('click', saveEngagement);

    // Gestion de tous les boutons de fermeture de modale
    document.querySelectorAll('.close-modal-btn').forEach(button => {
        button.addEventListener('click', () => {
            const modalId = button.dataset.closeModalId;
            closeModal(modalId);
        });
    });

    // Gestion de tous les déclencheurs d'accordéon
    document.querySelectorAll('.accordion-trigger').forEach(button => {
        button.addEventListener('click', () => {
            const accordionId = button.dataset.accordionId;
            toggleAccordion(accordionId);
        });
    });

    // Fermer la modale en cliquant en dehors
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            const modalId = event.target.id.replace('Modal', '');
            closeModal(modalId);
        }
    });

});