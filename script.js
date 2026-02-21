// Tüm notları tutacak ana dizi (Array)
let notlarDizisi = []; 
let duzenlenenNotIndex = null; 

// DOM referansları
const baslikInput = document.getElementById('not-baslik');
const icerikTextarea = document.getElementById('not-icerik');
const kaydetBtn = document.getElementById('kaydet-btn'); 
const temizleBtn = document.getElementById('temizle-btn');
const notlarContainer = document.getElementById('notlar-container');
const hataMesaji = document.getElementById('hata-mesaji');



/**
 * Notları listeler, silme/düzenleme butonlarını oluşturur.
 */
function notlariGoster() {
    notlarContainer.innerHTML = ''; 

    if (notlarDizisi.length === 0) {
        const p = document.createElement('p'); 
        p.className = 'bilgi-mesaji';
        p.textContent = 'Henüz bir not eklenmedi.'; 
        notlarContainer.appendChild(p); 
        return;
    }

    notlarDizisi.forEach((not, index) => {
        const notKart = document.createElement('div');
        notKart.className = 'not-kart';
        notKart.dataset.index = index; 

        const baslik = document.createElement('h3');
        baslik.textContent = not.baslik; 

        const icerik = document.createElement('p');
        icerik.textContent = not.icerik; 

        const tarihSpan = document.createElement('span');
        tarihSpan.className = 'not-tarih';
        tarihSpan.textContent = not.tarih; 

        // Aksiyon Butonları (Sil/Düzenle)
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'not-actions';

        const duzenleBtn = document.createElement('button');
        duzenleBtn.className = 'duzenle-btn';
        duzenleBtn.textContent = 'Düzenle';
        duzenleBtn.dataset.action = 'edit';

        const silBtn = document.createElement('button');
        silBtn.className = 'sil-btn';
        silBtn.textContent = 'Sil';
        silBtn.dataset.action = 'delete';
        
        actionsDiv.appendChild(duzenleBtn);
        actionsDiv.appendChild(silBtn);

        // Kartı birleştir
        notKart.appendChild(baslik); 
        notKart.appendChild(icerik);
        notKart.appendChild(tarihSpan);
        notKart.appendChild(actionsDiv);

        notlarContainer.prepend(notKart); // Son eklenen ilk görünür
    });
}


/**
 * Kaydet veya Güncelle işlevini yürütür.
 */
function notKaydetVeyaGuncelle() {
    hataMesaji.textContent = ''; 
    const baslik = baslikInput.value.trim();
    const icerik = icerikTextarea.value.trim();

    // Zorunlu alan kontrolü
    if (!baslik || !icerik) {
        gosterMesaj('Hata: Başlık ve içerik alanları boş bırakılamaz.', 'hata');
        return;
    }

    const tarih = new Date().toLocaleString('tr-TR', { 
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    if (duzenlenenNotIndex !== null) {
        // Güncelleme
        notlarDizisi[duzenlenenNotIndex].baslik = baslik;
        notlarDizisi[duzenlenenNotIndex].icerik = icerik;
        notlarDizisi[duzenlenenNotIndex].tarih = `Güncellendi: ${tarih}`;
        
        gosterMesaj('Not başarıyla güncellendi.', 'basari');
        
        duzenlenenNotIndex = null;
        kaydetBtn.textContent = 'Kaydet';
        kaydetBtn.classList.remove('duzenle-modunda');
    } else {
        // Yeni Kayıt
        const yeniNot = { baslik, icerik, tarih };
        notlarDizisi.unshift(yeniNot);
        gosterMesaj('Yeni not başarıyla eklendi.', 'basari');
    }

    notlariGoster();
    alanlariTemizle();
}


/**
 * Giriş alanlarını temizler (Temizle butonu işlevi).
 */
function alanlariTemizle() {
    baslikInput.value = '';
    icerikTextarea.value = '';
    hataMesaji.textContent = ''; 
    baslikInput.focus(); 
    
    // Eğer düzenleme modundaysak, o moddan çıkar
    if (duzenlenenNotIndex !== null) {
        duzenlenenNotIndex = null;
        kaydetBtn.textContent = 'Kaydet';
        kaydetBtn.classList.remove('duzenle-modunda');
    }
}


/**
 * Notu düzenleme alanına yükler.
 */
function notuDuzenle(index) {
    const not = notlarDizisi[index];
    baslikInput.value = not.baslik;
    icerikTextarea.value = not.icerik;
    
    duzenlenenNotIndex = index;
    kaydetBtn.textContent = 'Güncelle';
    kaydetBtn.classList.add('duzenle-modunda');
    
    baslikInput.focus();
    hataMesaji.textContent = ''; 
}


/**
 * Kullanıcıya mesaj gösterir.
 */
function gosterMesaj(mesaj, tip) {
    hataMesaji.textContent = mesaj;
    hataMesaji.className = tip === 'hata' ? 'hata' : 'basari-mesaji';

    setTimeout(() => {
        hataMesaji.textContent = '';
        hataMesaji.className = 'hata'; 
    }, 3000); 
}


// --- OLAY DİNLEYİCİLERİ ---
document.addEventListener('DOMContentLoaded', () => {

    // Kaydet/Güncelle çalışır
    if (kaydetBtn) kaydetBtn.addEventListener('click', notKaydetVeyaGuncelle);
    
    // Temizle çalışır
    if (temizleBtn) temizleBtn.addEventListener('click', alanlariTemizle);
    
    // Event Delegation: Silme/Düzenleme çalışır
    notlarContainer.addEventListener('click', (e) => {
        const hedef = e.target;
        if (hedef.tagName === 'BUTTON' && hedef.closest('.not-kart')) {
            const notKart = hedef.closest('.not-kart');
            const index = parseInt(notKart.dataset.index);
            const action = hedef.dataset.action;

            if (action === 'delete') {
                if (confirm("Bu notu silmek istediğinizden emin misiniz?")) {
                    notlarDizisi.splice(index, 1);
                    notlariGoster();
                    gosterMesaj('Not başarıyla silindi.', 'basari');
                }
            } else if (action === 'edit') {
                notuDuzenle(index);
            }
        }
    });

    
    [baslikInput, icerikTextarea].forEach(el => {
        if (!el) return;
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault(); 
                notKaydetVeyaGuncelle();
            }
        });
    });

    // Sayfa Yüklendiğinde
    notlariGoster();
});