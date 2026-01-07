// generador.js – 
document.addEventListener('DOMContentLoaded', () => {

    // Elementos
    const inputResultado = document.getElementById("resultado");
    const btnGenerar = document.getElementById("btn-generate");
    const btnCopiar = document.getElementById("btn-copy");
    const btnMostrar = document.getElementById("btn-show");

    const slider = document.getElementById("pwd-length");
    const lengthValue = document.getElementById("length-value");

    // Checkboxes ocultos pero activos
    document.getElementById("mayus").checked = true;
    document.getElementById("minus").checked = true;
    document.getElementById("nums").checked = true;
    document.getElementById("simbolos").checked = true;

    const strengthBar = document.getElementById("strength-bar");
    const strengthText = document.getElementById("strength-text");
    const msg = document.getElementById("msg");

    const simbolos = "!@#$%^&*_-+=?";

    // Slider dinámico
    slider.addEventListener("input", () => {
        lengthValue.textContent = slider.value;
    });

    // Generador contraseñas
    function generarNormal(longitud) {
        let chars =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
            "abcdefghijklmnopqrstuvwxyz" +
            "0123456789" +
            simbolos;

        let pass = "";
        for (let i = 0; i < longitud; i++) {
            pass += chars[Math.floor(Math.random() * chars.length)];
        }
        return pass;
    }

    function evaluarFortaleza(pass) {
        let score = 0;
        if (pass.length >= 8) score++;
        if (pass.length >= 12) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[a-z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[^A-Za-z0-9]/.test(pass)) score++;

        const pct = Math.round((score / 6) * 100);
        strengthBar.style.width = pct + "%";

        if (pct < 40) {
            strengthBar.style.background = "#d64545";
            strengthText.textContent = "Débil";
        } else if (pct < 70) {
            strengthBar.style.background = "#e0b94a";
            strengthText.textContent = "Media";
        } else {
            strengthBar.style.background = "#4ad66d";
            strengthText.textContent = "Fuerte";
        }
    }

    btnGenerar.addEventListener("click", () => {
        msg.textContent = "";
        const len = parseInt(slider.value);
        const pass = generarNormal(len);

        inputResultado.value = pass;
        evaluarFortaleza(pass);

        msg.textContent = "Contraseña generada ✅";
        msg.style.color = "#caa04f";
    });

    btnMostrar.addEventListener("click", () => {
        if (inputResultado.type === "password") {
            inputResultado.type = "text";
            btnMostrar.textContent = "🙈 Ocultar";
        } else {
            inputResultado.type = "password";
            btnMostrar.textContent = "👁️ Mostrar";
        }
    });

    btnCopiar.addEventListener("click", () => {
        if (!inputResultado.value) return;
        navigator.clipboard.writeText(inputResultado.value)
            .then(() => {
                btnCopiar.textContent = "Copiado!";
                setTimeout(() => btnCopiar.textContent = "📋 Copiar", 1500);
            });
    });

});
