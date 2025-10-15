// Clave para el almacenamiento local
const STORAGE_KEYS = {
    CATALOGO: 'catalogoCuentas',
    SALDOS: 'saldosCuentas',
    TRANSACCIONES: 'transaccionesContables',
    ESTADO_RESULTADOS: 'estadoResultadosDragGlamour'
};

// Variables globales
let catalogoCuentas = [];
let saldosCuentas = {};
let transacciones = [];

// Función para cargar datos del almacenamiento local
function cargarDatos() {
    // Catálogo de Cuentas (actualizado según tu imagen)
    const catalogoGuardado = localStorage.getItem(STORAGE_KEYS.CATALOGO);
    catalogoCuentas = catalogoGuardado ? JSON.parse(catalogoGuardado) : [
        { cuenta: 'Caja', tipo: 'Activo' },
        { cuenta: 'Banco', tipo: 'Activo' },
        { cuenta: 'Mercancía, Inventario', tipo: 'Activo' },
        { cuenta: 'Terreno', tipo: 'Activo' },
        { cuenta: 'Edificio', tipo: 'Activo' },
        { cuenta: 'Mobiliario', tipo: 'Activo' },
        { cuenta: 'Equipo de cómputo', tipo: 'Activo' },
        { cuenta: 'Equipo de entrega y reparto', tipo: 'Activo' },
        { cuenta: 'Equipo de transporte', tipo: 'Activo' },
        { cuenta: 'Gastos de instalación', tipo: 'Activo' },
        { cuenta: 'IVA acreditable', tipo: 'Activo' },
        { cuenta: 'IVA por acreditar', tipo: 'Activo' },
        { cuenta: 'Papelería y utiles', tipo: 'Activo' },
        { cuenta: 'Rentas pagadas por anticipado', tipo: 'Activo' },
        { cuenta: 'Clientes', tipo: 'Activo' },
        { cuenta: 'Documentos por pagar', tipo: 'Pasivo' },
        { cuenta: 'Acreedores', tipo: 'Pasivo' },
        { cuenta: 'Anticipo de clientes', tipo: 'Pasivo' },
        { cuenta: 'IVA trasladado', tipo: 'Pasivo' },
        { cuenta: 'IVA por trasladar', tipo: 'Pasivo' },
        { cuenta: 'Proveedores', tipo: 'Pasivo' },
        { cuenta: 'Capital social', tipo: 'Capital Contable' },
        { cuenta: 'Compras', tipo: 'Gasto' },
        { cuenta: 'Ventas', tipo: 'Ingreso' },
        { cuenta: 'Gastos de venta', tipo: 'Gasto' },
        { cuenta: 'Gastos de admon', tipo: 'Gasto' },
        { cuenta: 'Dep. Acum. Edificio', tipo: 'Activo' },
        { cuenta: 'Dep. Acum. Eq. Transporte', tipo: 'Activo' },
        { cuenta: 'Dep. Acum. Eq. Cómputo', tipo: 'Activo' },
        { cuenta: 'Dep. Acum. Mobiliario y Eq. Admon.', tipo: 'Activo' },
        { cuenta: 'Dep. Acum. Eq. Entrega y Reparto', tipo: 'Activo' },
        { cuenta: 'Dep. Acum. Gastos de instalación', tipo: 'Activo' }
    ];

    // Saldos (iniciar en 0)
    const saldosGuardados = localStorage.getItem(STORAGE_KEYS.SALDOS);
    saldosCuentas = saldosGuardados ? JSON.parse(saldosGuardados) : {};
    
    // Inicializar todas las cuentas en 0 si no existen
    catalogoCuentas.forEach(cuenta => {
        if (saldosCuentas[cuenta.cuenta] === undefined) {
            saldosCuentas[cuenta.cuenta] = 0;
        }
    });

    // Transacciones (iniciar vacío)
    const transaccionesGuardadas = localStorage.getItem(STORAGE_KEYS.TRANSACCIONES);
    transacciones = transaccionesGuardadas ? JSON.parse(transaccionesGuardadas) : [];
}

// Función para resetear completamente los datos
function resetearDatos() {
    if (confirm('¿Estás seguro de que quieres resetear TODOS los datos? Se perderá toda la información y se iniciará desde cero.')) {
        // Eliminar todos los datos del localStorage
        localStorage.removeItem(STORAGE_KEYS.SALDOS);
        localStorage.removeItem(STORAGE_KEYS.TRANSACCIONES);
        localStorage.removeItem(STORAGE_KEYS.CATALOGO);
        localStorage.removeItem(STORAGE_KEYS.ESTADO_RESULTADOS);
        
        // Recargar la página para reiniciar todo
        alert('✅ Todos los datos han sido reseteados. La página se recargará.');
        location.reload();
    }
}

// Función para resetear solo transacciones (más suave)
function resetearTransacciones() {
    if (confirm('¿Resetear solo las transacciones? Los saldos volverán a 0 pero se mantendrá el catálogo de cuentas.')) {
        // Reiniciar transacciones
        transacciones = [];
        
        // Reiniciar saldos a 0
        Object.keys(saldosCuentas).forEach(cuenta => {
            saldosCuentas[cuenta] = 0;
        });
        
        // Guardar cambios
        guardarDatos();
        
        // Actualizar interfaz
        renderBalance();
        renderHistory();
        
        alert('✅ Transacciones y saldos reseteados a 0');
    }
}

// Función para guardar datos en el almacenamiento local
function guardarDatos() {
    localStorage.setItem(STORAGE_KEYS.CATALOGO, JSON.stringify(catalogoCuentas));
    localStorage.setItem(STORAGE_KEYS.SALDOS, JSON.stringify(saldosCuentas));
    localStorage.setItem(STORAGE_KEYS.TRANSACCIONES, JSON.stringify(transacciones));
    
    // Actualizar estadísticas del footer
    actualizarEstadisticasFooter();
    
    // Mostrar indicador de guardado
    mostrarIndicadorGuardado();
}

// Función para mostrar indicador de guardado
function mostrarIndicadorGuardado() {
    const indicator = document.getElementById('save-indicator');
    if (indicator) {
        indicator.classList.add('show');
        setTimeout(() => {
            indicator.classList.remove('show');
        }, 3000);
    }
}

// Función para actualizar estadísticas del footer
function actualizarEstadisticasFooter() {
    const footerTransactions = document.getElementById('footer-transactions');
    const footerAccounts = document.getElementById('footer-accounts');
    const footerBalance = document.getElementById('footer-balance');
    
    if (footerTransactions) {
        footerTransactions.textContent = transacciones.length;
    }
    if (footerAccounts) {
        footerAccounts.textContent = catalogoCuentas.length;
    }
    if (footerBalance) {
        const totalActivo = calcularTotalActivo();
        footerBalance.textContent = `$${formatNumber(totalActivo)}`;
    }
    
    // Actualizar contador de transacciones
    const transactionsCount = document.getElementById('transactions-count');
    if (transactionsCount) {
        transactionsCount.textContent = transacciones.length;
    }
}

// Función para exportar datos
function exportarDatos() {
    const datos = {
        catalogoCuentas,
        saldosCuentas,
        transacciones,
        fechaExportacion: new Date().toISOString(),
        totalTransacciones: transacciones.length,
        totalCuentas: catalogoCuentas.length,
        version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_drag_glamour_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert(`✅ Datos exportados correctamente\n📊 Transacciones: ${transacciones.length}\n🏦 Cuentas: ${catalogoCuentas.length}`);
}

// Función para importar datos
function importarDatos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const datos = JSON.parse(event.target.result);
                
                if (datos.catalogoCuentas && datos.saldosCuentas && datos.transacciones) {
                    if (confirm(`¿Importar estos datos?\n📊 Transacciones: ${datos.transacciones.length}\n🏦 Cuentas: ${datos.catalogoCuentas.length}\n\nSe sobrescribirán los datos actuales.`)) {
                        // Actualizar variables globales
                        catalogoCuentas.length = 0;
                        catalogoCuentas.push(...datos.catalogoCuentas);
                        
                        Object.keys(saldosCuentas).forEach(key => delete saldosCuentas[key]);
                        Object.assign(saldosCuentas, datos.saldosCuentas);
                        
                        transacciones.length = 0;
                        transacciones.push(...datos.transacciones);
                        
                        // Guardar en localStorage
                        guardarDatos();
                        
                        // Actualizar la interfaz
                        renderSelectOptions();
                        renderHistory();
                        
                        alert('✅ Datos importados correctamente');
                    }
                } else {
                    alert('❌ El archivo no tiene el formato correcto');
                }
            } catch (error) {
                alert('❌ Error al importar el archivo: ' + error.message);
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// Función de ayuda para formatear números
function formatNumber(num) {
    if (num === 0) {
        return '0.00';
    }
    if (Math.abs(num) < 1) {
        return num.toFixed(2);
    }
    if (Number.isInteger(num)) {
        return num.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    }
    return num.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Función de ayuda para encontrar una cuenta por su nombre
function findAccountByName(name) {
    for (const item of catalogoCuentas) {
        if (item.cuenta === name) {
            return item;
        }
    }
    return null;
}

// Calcular total activo
function calcularTotalActivo() {
    return catalogoCuentas
        .filter(c => c.tipo === 'Activo')
        .reduce((sum, item) => sum + (saldosCuentas[item.cuenta] || 0), 0);
}

function renderSelectOptions() {
    const select = document.getElementById('cuenta');
    if (!select) return;
    
    // Guardar selección actual
    const currentSelection = select.value;
    
    select.innerHTML = '<option value="">Seleccione una cuenta</option>';
    
    // Agrupar cuentas por tipo
    const cuentasPorTipo = {};
    catalogoCuentas.forEach(item => {
        if (!cuentasPorTipo[item.tipo]) {
            cuentasPorTipo[item.tipo] = [];
        }
        cuentasPorTipo[item.tipo].push(item);
    });
    
    // Ordenar tipos
    const tiposOrdenados = ['Activo', 'Pasivo', 'Capital Contable', 'Ingreso', 'Gasto'];
    
    tiposOrdenados.forEach(tipo => {
        if (cuentasPorTipo[tipo]) {
            const optgroup = document.createElement('optgroup');
            optgroup.label = `${tipo}`;
            
            cuentasPorTipo[tipo].forEach(item => {
                const option = document.createElement('option');
                option.value = item.cuenta.trim();
                option.textContent = `${item.cuenta}`;
                optgroup.appendChild(option);
            });
            
            select.appendChild(optgroup);
        }
    });
    
    // Restaurar selección si existe
    if (currentSelection && findAccountByName(currentSelection)) {
        select.value = currentSelection;
    }
}

function renderBalance() {
    // Esta función se mantiene para compatibilidad pero no se usa en el nuevo diseño
    console.log('Balance actualizado');
}

function renderHistory() {
    const historyBody = document.getElementById('history-body');
    if (!historyBody) return;
    
    historyBody.innerHTML = '';
    
    if (transacciones.length === 0) {
        historyBody.innerHTML = `
            <div class="empty-state">
                <span class="icon">📊</span>
                <h4>No hay transacciones registradas</h4>
                <p>Comience agregando una transacción</p>
            </div>`;
        return;
    }
    
    // Mostrar últimas transacciones primero
    const transaccionesReversa = [...transacciones].reverse();
    
    transaccionesReversa.forEach(tx => {
        const transactionItem = document.createElement('div');
        transactionItem.classList.add('transaction-item');
        
        transactionItem.innerHTML = `
            <div class="transaction-header">
                <span class="transaction-date">${tx.fecha}</span>
                <span class="transaction-type">${tx.cuenta}</span>
            </div>
            <div class="transaction-concept">${tx.concepto || 'Sin concepto'}</div>
            <div class="transaction-amounts">
                <span class="amount-debit">${tx.cargo > 0 ? `Cargo: $${formatNumber(tx.cargo)}` : ''}</span>
                <span class="amount-credit">${tx.abono > 0 ? `Abono: $${formatNumber(tx.abono)}` : ''}</span>
            </div>
        `;
        
        historyBody.appendChild(transactionItem);
    });
}

// FUNCIONES PARA REPORTES FINANCIEROS

function calcularMovDebe(cuentaNombre) {
    return transacciones
        .filter(tx => tx.cuenta === cuentaNombre)
        .reduce((sum, tx) => sum + tx.cargo, 0);
}

function calcularMovHaber(cuentaNombre) {
    return transacciones
        .filter(tx => tx.cuenta === cuentaNombre)
        .reduce((sum, tx) => sum + tx.abono, 0);
}

function generarBalanzaComprobacion() {
    const container = document.getElementById('report-container-balanza') || document.getElementById('report-container');
    let html = `
        <div class="report-container">
            <div class="report-header">
                <h3>📊 Balanza de Comprobación</h3>
                <div class="report-meta">Generado el ${new Date().toLocaleDateString()}</div>
            </div>
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Cuenta</th>
                            <th class="text-right">Mov. Debe</th>
                            <th class="text-right">Mov. Haber</th>
                            <th class="text-right">Saldo Deudor</th>
                            <th class="text-right">Saldo Acreedor</th>
                        </tr>
                    </thead>
                    <tbody>`;
    
    let totalDebe = 0;
    let totalHaber = 0;
    let totalSaldoDeudor = 0;
    let totalSaldoAcreedor = 0;
    
    catalogoCuentas.forEach(cuenta => {
        const saldo = saldosCuentas[cuenta.cuenta] || 0;
        const movDebe = calcularMovDebe(cuenta.cuenta);
        const movHaber = calcularMovHaber(cuenta.cuenta);
        
        let saldoDeudor = 0;
        let saldoAcreedor = 0;
        
        if (['Activo', 'Gasto'].includes(cuenta.tipo)) {
            saldoDeudor = saldo > 0 ? saldo : 0;
        } else {
            saldoAcreedor = saldo > 0 ? saldo : 0;
        }
        
        if (movDebe > 0 || movHaber > 0 || saldo !== 0) {
            html += `<tr>
                        <td><strong>${cuenta.cuenta}</strong><br><small>${cuenta.tipo}</small></td>
                        <td class="text-right">${movDebe > 0 ? `$${formatNumber(movDebe)}` : ''}</td>
                        <td class="text-right">${movHaber > 0 ? `$${formatNumber(movHaber)}` : ''}</td>
                        <td class="text-right">${saldoDeudor > 0 ? `$${formatNumber(saldoDeudor)}` : ''}</td>
                        <td class="text-right">${saldoAcreedor > 0 ? `$${formatNumber(saldoAcreedor)}` : ''}</td>
                    </tr>`;
                    
            totalDebe += movDebe;
            totalHaber += movHaber;
            totalSaldoDeudor += saldoDeudor;
            totalSaldoAcreedor += saldoAcreedor;
        }
    });
    
    // Verificar si cuadra
    const cuadraMovimientos = Math.abs(totalDebe - totalHaber) < 0.01;
    const cuadraSaldos = Math.abs(totalSaldoDeudor - totalSaldoAcreedor) < 0.01;
    
    html += `<tr class="total-row">
                <td><strong>TOTALES</strong></td>
                <td class="text-right"><strong>$${formatNumber(totalDebe)}</strong></td>
                <td class="text-right"><strong>$${formatNumber(totalHaber)}</strong></td>
                <td class="text-right"><strong>$${formatNumber(totalSaldoDeudor)}</strong></td>
                <td class="text-right"><strong>$${formatNumber(totalSaldoAcreedor)}</strong></td>
            </tr>
            </tbody></table></div>`;
    
    // Mensaje de estado
    html += `<div class="report-status" style="margin-top: 1rem; padding: 1rem; border-radius: 8px; background: ${cuadraMovimientos && cuadraSaldos ? '#d4edda' : '#f8d7da'}; color: ${cuadraMovimientos && cuadraSaldos ? '#155724' : '#721c24'}">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                    <span>${cuadraMovimientos ? '✅' : '❌'}</span>
                    Movimientos: ${cuadraMovimientos ? 'Cuadran correctamente' : 'No cuadran'}
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span>${cuadraSaldos ? '✅' : '❌'}</span>
                    Saldos: ${cuadraSaldos ? 'Cuadran correctamente' : 'No cuadran'}
                </div>
            </div>
        </div>`;
    
    container.innerHTML = html;
}

// FUNCIÓN ESPECIAL PARA LIBRO MAYOR CON CUENTAS T
function generarLibroMayor() {
    const container = document.getElementById('report-container-mayor') || document.getElementById('report-container');
    let html = `
        <div class="report-container">
            <div class="report-header">
                <h3>🧾 Libro Mayor - Cuentas T</h3>
                <div class="report-meta">Estructura de Cuentas T para análisis contable</div>
            </div>`;
    
    if (transacciones.length === 0) {
        html += `
            <div class="empty-state">
                <span class="icon">📊</span>
                <h4>No hay transacciones registradas</h4>
                <p>Registre algunas transacciones para generar el libro mayor.</p>
            </div>
        </div>`;
        container.innerHTML = html;
        return;
    }
    
    // Generar Cuentas T para cada cuenta que tenga transacciones
    let cuentasConMovimientos = 0;
    
    catalogoCuentas.forEach(cuenta => {
        const transaccionesCuenta = transacciones.filter(tx => tx.cuenta === cuenta.cuenta);
        
        if (transaccionesCuenta.length > 0) {
            cuentasConMovimientos++;
            
            let totalDebe = 0;
            let totalHaber = 0;
            let movimientosDebe = [];
            let movimientosHaber = [];
            
            // Procesar transacciones
            transaccionesCuenta.forEach(tx => {
                if (tx.cargo > 0) {
                    movimientosDebe.push({
                        concepto: tx.concepto || 'Movimiento',
                        monto: tx.cargo,
                        fecha: tx.fecha
                    });
                    totalDebe += tx.cargo;
                }
                if (tx.abono > 0) {
                    movimientosHaber.push({
                        concepto: tx.concepto || 'Movimiento',
                        monto: tx.abono,
                        fecha: tx.fecha
                    });
                    totalHaber += tx.abono;
                }
            });
            
            // Calcular saldo
            let saldo = 0;
            let tipoSaldo = '';
            
            if (['Activo', 'Gasto'].includes(cuenta.tipo)) {
                saldo = totalDebe - totalHaber;
                tipoSaldo = saldo >= 0 ? 'deudor' : 'acreedor';
            } else {
                saldo = totalHaber - totalDebe;
                tipoSaldo = saldo >= 0 ? 'acreedor' : 'deudor';
            }
            
            html += `
                <div class="t-account">
                    <div class="t-account-header">
                        ${cuenta.cuenta} - ${cuenta.tipo}
                    </div>
                    <div class="t-account-content">
                        <div class="t-account-side debe">
                            <div class="t-side-header">DEBE</div>
                            ${movimientosDebe.map(mov => `
                                <div class="t-movement">
                                    <span>${mov.concepto}<br><small>${mov.fecha}</small></span>
                                    <span>$${formatNumber(mov.monto)}</span>
                                </div>
                            `).join('')}
                            <div class="t-total">
                                <span>Movimiento Deudor</span>
                                <span>$${formatNumber(totalDebe)}</span>
                            </div>
                            ${tipoSaldo === 'deudor' ? `
                                <div class="t-saldo">
                                    <span>Saldo Deudor</span>
                                    <span>$${formatNumber(Math.abs(saldo))}</span>
                                </div>
                            ` : ''}
                        </div>
                        
                        <div class="t-account-side haber">
                            <div class="t-side-header">HABER</div>
                            ${movimientosHaber.map(mov => `
                                <div class="t-movement">
                                    <span>${mov.concepto}<br><small>${mov.fecha}</small></span>
                                    <span>$${formatNumber(mov.monto)}</span>
                                </div>
                            `).join('')}
                            <div class="t-total">
                                <span>Movimiento Acreedor</span>
                                <span>$${formatNumber(totalHaber)}</span>
                            </div>
                            ${tipoSaldo === 'acreedor' ? `
                                <div class="t-saldo">
                                    <span>Saldo Acreedor</span>
                                    <span>$${formatNumber(Math.abs(saldo))}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>`;
        }
    });
    
    if (cuentasConMovimientos === 0) {
        html = `
            <div class="report-container">
                <div class="report-header">
                    <h3>🧾 Libro Mayor</h3>
                </div>
                <div class="empty-state">
                    <span class="icon">📊</span>
                    <h4>No hay cuentas con movimientos</h4>
                    <p>Registre transacciones para generar el libro mayor.</p>
                </div>
            </div>`;
    }
    
    container.innerHTML = html;
}

// FUNCIÓN PARA ESTADO DE RESULTADOS EDITABLE
function generarEstadoResultados() {
    const container = document.getElementById('report-container-resultados') || document.getElementById('report-container');
    
    const fechaActual = new Date().toLocaleDateString();
    
    const html = `
        <div class="report-container">
            <div class="report-header">
                <h3>🌟 Estado de Resultados</h3>
                <div class="report-meta">Editables - ${fechaActual}</div>
            </div>
            
            <table class="editable-table">
                <thead>
                    <tr>
                        <th style="width: 60%">Concepto</th>
                        <th style="width: 20%">Valor</th>
                        <th style="width: 20%">Total</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Ventas Netas -->
                    <tr>
                        <td><strong>Ventas netas</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="ventas-netas" value="15000" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td rowspan="4" class="calculated-cell" id="total-ventas-netas">$15,000.00</td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Desventas s/ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="desventas-ventas" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Devoluciones s/ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="devoluciones-ventas" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Rebajas s/ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="rebajas-ventas" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    
                    <!-- Inventario y Compras -->
                    <tr>
                        <td><strong>Inventario inicial</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="inventario-inicial" value="25000" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-inventario-inicial">$25,000.00</td>
                    </tr>
                    <tr>
                        <td><strong>Compras</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="compras" value="27500" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td rowspan="5" class="calculated-cell" id="total-compras-netas">$27,500.00</td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Gastos de compras</td>
                        <td>
                            <input type="number" class="editable-input" id="gastos-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Descuentos s/compras</td>
                        <td>
                            <input type="number" class="editable-input" id="descuentos-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Devoluciones s/compras</td>
                        <td>
                            <input type="number" class="editable-input" id="devoluciones-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Rebajas s/compras</td>
                        <td>
                            <input type="number" class="editable-input" id="rebajas-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    
                    <!-- Cálculos Intermedios -->
                    <tr>
                        <td><strong>Mercancías disponibles</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="mercaderias-disponibles">$52,500.00</td>
                    </tr>
                    <tr>
                        <td><strong>Inventario Final</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="inventario-final" value="52500" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-inventario-final">$52,500.00</td>
                    </tr>
                    <tr>
                        <td><strong>Costo de venta</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="costo-venta">$0.00</td>
                    </tr>
                    <tr>
                        <td><strong>Utilidad bruta</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="utilidad-bruta">$15,000.00</td>
                    </tr>
                    
                    <!-- Gastos de Operación -->
                    <tr>
                        <td><strong>Gastos de operación</strong></td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Gastos de ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="gastos-ventas" value="4500" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-gastos-ventas">$4,500.00</td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Gastos de Administración</td>
                        <td>
                            <input type="number" class="editable-input" id="gastos-administracion" value="11479.164" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-gastos-admin">$11,479.16</td>
                    </tr>
                    
                    <!-- Resultado Final -->
                    <tr style="background: linear-gradient(135deg, var(--pastel-pink), var(--lavender));">
                        <td><strong>Pérdida por operación</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="perdida-operacion">$979.16</td>
                    </tr>
                    <tr style="background: linear-gradient(135deg, var(--magic-pink), var(--hot-pink)); color: white;">
                        <td><strong>PÉRDIDA NETA DEL EJERCICIO</strong></td>
                        <td></td>
                        <td style="font-weight: 700; font-size: 1.2rem; text-align: right; padding: 1.2rem;" id="perdida-neta">$979.16</td>
                    </tr>
                </tbody>
            </table>
            
            <div style="margin-top: 2rem; text-align: center;">
                <button class="magic-btn" onclick="guardarEstadoResultados()">
                    <span>💾 Guardar Estado de Resultados</span>
                </button>
            </div>
        </div>`;
    
    container.innerHTML = html;
    
    // Calcular valores iniciales y cargar datos guardados
    setTimeout(() => {
        calcularEstadoResultados();
        cargarEstadoResultadosGuardado();
    }, 100);
}

// FUNCIÓN PARA CALCULAR ESTADO DE RESULTADOS
function calcularEstadoResultados() {
    // Obtener valores de los inputs
    const ventasNetas = parseFloat(document.getElementById('ventas-netas').value) || 0;
    const desventasVentas = parseFloat(document.getElementById('desventas-ventas').value) || 0;
    const devolucionesVentas = parseFloat(document.getElementById('devoluciones-ventas').value) || 0;
    const rebajasVentas = parseFloat(document.getElementById('rebajas-ventas').value) || 0;
    
    const inventarioInicial = parseFloat(document.getElementById('inventario-inicial').value) || 0;
    const compras = parseFloat(document.getElementById('compras').value) || 0;
    const gastosCompras = parseFloat(document.getElementById('gastos-compras').value) || 0;
    const descuentosCompras = parseFloat(document.getElementById('descuentos-compras').value) || 0;
    const devolucionesCompras = parseFloat(document.getElementById('devoluciones-compras').value) || 0;
    const rebajasCompras = parseFloat(document.getElementById('rebajas-compras').value) || 0;
    
    const inventarioFinal = parseFloat(document.getElementById('inventario-final').value) || 0;
    const gastosVentas = parseFloat(document.getElementById('gastos-ventas').value) || 0;
    const gastosAdministracion = parseFloat(document.getElementById('gastos-administracion').value) || 0;
    
    // Cálculos
    const totalVentasNetas = ventasNetas - desventasVentas - devolucionesVentas - rebajasVentas;
    const totalComprasNetas = compras + gastosCompras - descuentosCompras - devolucionesCompras - rebajasCompras;
    const mercaderiasDisponibles = inventarioInicial + totalComprasNetas;
    const costoVenta = mercaderiasDisponibles - inventarioFinal;
    const utilidadBruta = totalVentasNetas - costoVenta;
    const totalGastosOperacion = gastosVentas + gastosAdministracion;
    const perdidaOperacion = utilidadBruta - totalGastosOperacion;
    const perdidaNeta = perdidaOperacion;
    
    // Actualizar displays
    if (document.getElementById('total-ventas-netas')) {
        document.getElementById('total-ventas-netas').textContent = `$${formatNumber(totalVentasNetas)}`;
        document.getElementById('display-inventario-inicial').textContent = `$${formatNumber(inventarioInicial)}`;
        document.getElementById('total-compras-netas').textContent = `$${formatNumber(totalComprasNetas)}`;
        document.getElementById('mercaderias-disponibles').textContent = `$${formatNumber(mercaderiasDisponibles)}`;
        document.getElementById('display-inventario-final').textContent = `$${formatNumber(inventarioFinal)}`;
        document.getElementById('costo-venta').textContent = `$${formatNumber(costoVenta)}`;
        document.getElementById('utilidad-bruta').textContent = `$${formatNumber(utilidadBruta)}`;
        document.getElementById('display-gastos-ventas').textContent = `$${formatNumber(gastosVentas)}`;
        document.getElementById('display-gastos-admin').textContent = `$${formatNumber(gastosAdministracion)}`;
        document.getElementById('perdida-operacion').textContent = `$${formatNumber(perdidaOperacion)}`;
        document.getElementById('perdida-neta').textContent = `$${formatNumber(perdidaNeta)}`;
    }
}

// FUNCIÓN PARA GUARDAR ESTADO DE RESULTADOS
function guardarEstadoResultados() {
    const estadoResultados = {
        fecha: new Date().toISOString(),
        ventasNetas: parseFloat(document.getElementById('ventas-netas').value) || 0,
        desventasVentas: parseFloat(document.getElementById('desventas-ventas').value) || 0,
        devolucionesVentas: parseFloat(document.getElementById('devoluciones-ventas').value) || 0,
        rebajasVentas: parseFloat(document.getElementById('rebajas-ventas').value) || 0,
        inventarioInicial: parseFloat(document.getElementById('inventario-inicial').value) || 0,
        compras: parseFloat(document.getElementById('compras').value) || 0,
        gastosCompras: parseFloat(document.getElementById('gastos-compras').value) || 0,
        descuentosCompras: parseFloat(document.getElementById('descuentos-compras').value) || 0,
        devolucionesCompras: parseFloat(document.getElementById('devoluciones-compras').value) || 0,
        rebajasCompras: parseFloat(document.getElementById('rebajas-compras').value) || 0,
        inventarioFinal: parseFloat(document.getElementById('inventario-final').value) || 0,
        gastosVentas: parseFloat(document.getElementById('gastos-ventas').value) || 0,
        gastosAdministracion: parseFloat(document.getElementById('gastos-administracion').value) || 0
    };
    
    localStorage.setItem(STORAGE_KEYS.ESTADO_RESULTADOS, JSON.stringify(estadoResultados));
    
    // Mostrar indicador de guardado
    const indicator = document.getElementById('save-indicator');
    if (indicator) {
        indicator.textContent = '💾 Estado de Resultados guardado mágicamente';
        indicator.classList.add('show');
        setTimeout(() => {
            indicator.classList.remove('show');
        }, 3000);
    }
    
    alert('✨ Estado de Resultados guardado exitosamente');
}

// FUNCIÓN PARA CARGAR ESTADO DE RESULTADOS GUARDADO
function cargarEstadoResultadosGuardado() {
    const guardado = localStorage.getItem(STORAGE_KEYS.ESTADO_RESULTADOS);
    if (guardado) {
        const datos = JSON.parse(guardado);
        
        // Actualizar inputs con datos guardados
        Object.keys(datos).forEach(key => {
            if (key !== 'fecha' && document.getElementById(key)) {
                document.getElementById(key).value = datos[key];
            }
        });
        
        // Recalcular
        calcularEstadoResultados();
    }
}

function generarEstadoResultados() {
    const container = document.getElementById('report-container-resultados') || document.getElementById('report-container');
    
    const fechaActual = new Date().toLocaleDateString();
    
    const html = `
        <div class="report-container">
            <div class="report-header">
                <h3>🌟 Estado de Resultados</h3>
                <div class="report-meta">Editables - ${fechaActual}</div>
            </div>
            
            <table class="editable-table">
                <thead>
                    <tr>
                        <th style="width: 60%">Concepto</th>
                        <th style="width: 20%">Valor</th>
                        <th style="width: 20%">Total</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Ventas Netas -->
                    <tr>
                        <td><strong>Ventas netas</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="ventas-netas" value="15000" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td rowspan="4" class="calculated-cell" id="total-ventas-netas">$15,000.00</td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Desventas s/ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="desventas-ventas" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Devoluciones s/ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="devoluciones-ventas" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Rebajas s/ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="rebajas-ventas" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    
                    <!-- Inventario y Compras -->
                    <tr>
                        <td><strong>Inventario inicial</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="inventario-inicial" value="25000" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-inventario-inicial">$25,000.00</td>
                    </tr>
                    <tr>
                        <td><strong>Compras</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="compras" value="27500" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td rowspan="5" class="calculated-cell" id="total-compras-netas">$27,500.00</td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Gastos de compras</td>
                        <td>
                            <input type="number" class="editable-input" id="gastos-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Descuentos s/compras</td>
                        <td>
                            <input type="number" class="editable-input" id="descuentos-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Devoluciones s/compras</td>
                        <td>
                            <input type="number" class="editable-input" id="devoluciones-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Rebajas s/compras</td>
                        <td>
                            <input type="number" class="editable-input" id="rebajas-compras" value="0" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                    </tr>
                    
                    <!-- Cálculos Intermedios -->
                    <tr>
                        <td><strong>Mercancías disponibles</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="mercaderias-disponibles">$52,500.00</td>
                    </tr>
                    <tr>
                        <td><strong>Inventario Final</strong></td>
                        <td>
                            <input type="number" class="editable-input" id="inventario-final" value="52500" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-inventario-final">$52,500.00</td>
                    </tr>
                    <tr>
                        <td><strong>Costo de venta</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="costo-venta">$0.00</td>
                    </tr>
                    <tr>
                        <td><strong>Utilidad bruta</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="utilidad-bruta">$15,000.00</td>
                    </tr>
                    
                    <!-- Gastos de Operación -->
                    <tr>
                        <td><strong>Gastos de operación</strong></td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Gastos de ventas</td>
                        <td>
                            <input type="number" class="editable-input" id="gastos-ventas" value="4500" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-gastos-ventas">$4,500.00</td>
                    </tr>
                    <tr>
                        <td style="padding-left: 2rem;">Gastos de Administración</td>
                        <td>
                            <input type="number" class="editable-input" id="gastos-administracion" value="11479.164" step="0.01" onchange="calcularEstadoResultados()">
                        </td>
                        <td class="calculated-cell" id="display-gastos-admin">$11,479.16</td>
                    </tr>
                    
                    <!-- Resultado Final -->
                    <tr style="background: linear-gradient(135deg, var(--pastel-pink), var(--lavender));">
                        <td><strong>Pérdida por operación</strong></td>
                        <td></td>
                        <td class="calculated-cell" id="perdida-operacion">$979.16</td>
                    </tr>
                    <tr style="background: linear-gradient(135deg, var(--magic-pink), var(--hot-pink)); color: white;">
                        <td><strong>PÉRDIDA NETA DEL EJERCICIO</strong></td>
                        <td></td>
                        <td style="font-weight: 700; font-size: 1.2rem; text-align: right; padding: 1.2rem;" id="perdida-neta">$979.16</td>
                    </tr>
                </tbody>
            </table>
            
            <div style="margin-top: 2rem; text-align: center;">
                <button class="magic-btn" onclick="guardarEstadoResultados()">
                    <span>💾 Guardar Estado de Resultados</span>
                </button>
            </div>
        </div>`;
    
    container.innerHTML = html;
    
    // Calcular valores iniciales y cargar datos guardados
    setTimeout(() => {
        calcularEstadoResultados();
        cargarEstadoResultadosGuardado();
    }, 100);
}

function generarBalanceGeneral() {
    const container = document.getElementById('report-container-balance') || document.getElementById('report-container');
    const totalActivo = calcularTotalActivo();
    
    if (totalActivo === 0) {
        const html = `
            <div class="report-container">
                <div class="report-header">
                    <h3>🏰 Balance General</h3>
                </div>
                <div class="empty-state">
                    <span class="icon">📊</span>
                    <h4>No hay datos contables registrados</h4>
                    <p>Registre transacciones para generar el balance general.</p>
                </div>
            </div>`;
        container.innerHTML = html;
        return;
    }
    
    // ACTIVOS
    const activosCirculantes = ['Caja', 'Banco', 'Clientes', 'Mercancía, Inventario', 'IVA acreditable', 'IVA por acreditar', 'Papelería y utiles'];
    const activosFijos = ['Terreno', 'Edificio', 'Mobiliario', 'Equipo de cómputo', 'Equipo de entrega y reparto', 'Equipo de transporte', 'Gastos de instalación'];
    const depreciacionesAcumuladas = ['Dep. Acum. Edificio', 'Dep. Acum. Eq. Transporte', 'Dep. Acum. Eq. Cómputo', 'Dep. Acum. Mobiliario y Eq. Admon.', 'Dep. Acum. Eq. Entrega y Reparto', 'Dep. Acum. Gastos de instalación'];
    const activosDiferidos = ['Rentas pagadas por anticipado'];
    
    // Calcular totales
    let totalActivoCirculante = activosCirculantes.reduce((sum, cuenta) => sum + (saldosCuentas[cuenta] || 0), 0);
    let totalActivoFijo = activosFijos.reduce((sum, cuenta) => sum + (saldosCuentas[cuenta] || 0), 0);
    let totalDepreciacion = depreciacionesAcumuladas.reduce((sum, cuenta) => sum + (saldosCuentas[cuenta] || 0), 0);
    let totalActivoDiferido = activosDiferidos.reduce((sum, cuenta) => sum + (saldosCuentas[cuenta] || 0), 0);
    
    const activoFijoNeto = totalActivoFijo - totalDepreciacion;
    const totalActivoFinal = totalActivoCirculante + activoFijoNeto + totalActivoDiferido;
    
    // PASIVOS
    const pasivosCirculantes = ['Documentos por pagar', 'Acreedores', 'Anticipo de clientes', 'IVA trasladado', 'IVA por trasladar', 'Proveedores'];
    const totalPasivo = pasivosCirculantes.reduce((sum, cuenta) => sum + (saldosCuentas[cuenta] || 0), 0);
    
    // CAPITAL
    const capitalSocial = saldosCuentas['Capital social'] || 0;
    const utilidadEjercicio = calcularUtilidadEjercicio();
    const totalCapital = capitalSocial + utilidadEjercicio;
    
    const html = `
        <div class="report-container">
            <div class="report-header">
                <h3>🏰 Balance General</h3>
                <div class="report-meta">Al ${new Date().toLocaleDateString()}</div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                <div style="border: 3px solid var(--magic-pink); border-radius: 15px; overflow: hidden; background: white;">
                    <div style="background: linear-gradient(135deg, var(--magic-pink), var(--hot-pink)); color: white; padding: 1rem; font-weight: 600; text-align: center;">
                        <h4 style="margin: 0;">ACTIVO</h4>
                    </div>
                    
                    <div style="padding: 1.5rem; border-bottom: 2px dashed var(--pastel-pink);">
                        <h5 style="color: var(--hot-pink); margin-bottom: 0.75rem; font-weight: 600;">Activo Circulante</h5>
                        ${activosCirculantes.map(cuenta => {
                            const saldo = saldosCuentas[cuenta] || 0;
                            return saldo !== 0 ? `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink);">
                                <span>${cuenta}</span>
                                <span style="font-weight: 600;">$${formatNumber(saldo)}</span>
                            </div>` : '';
                        }).join('')}
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; margin-top: 0.5rem; border-top: 3px double var(--magic-pink); font-weight: 700; background: var(--pastel-pink); padding: 1rem; border-radius: 8px;">
                            <span>Total Activo Circulante</span>
                            <span>$${formatNumber(totalActivoCirculante)}</span>
                        </div>
                    </div>
                    
                    <div style="padding: 1.5rem; border-bottom: 2px dashed var(--pastel-pink);">
                        <h5 style="color: var(--hot-pink); margin-bottom: 0.75rem; font-weight: 600;">Activo Fijo</h5>
                        ${activosFijos.map(cuenta => {
                            const saldo = saldosCuentas[cuenta] || 0;
                            return saldo !== 0 ? `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink);">
                                <span>${cuenta}</span>
                                <span style="font-weight: 600;">$${formatNumber(saldo)}</span>
                            </div>` : '';
                        }).join('')}
                        ${totalDepreciacion > 0 ? `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink); color: #E74C3C;">
                            <span>Depreciación Acumulada</span>
                            <span style="font-weight: 600;">($${formatNumber(totalDepreciacion)})</span>
                        </div>` : ''}
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; margin-top: 0.5rem; border-top: 3px double var(--magic-pink); font-weight: 700; background: var(--pastel-pink); padding: 1rem; border-radius: 8px;">
                            <span>Total Activo Fijo Neto</span>
                            <span>$${formatNumber(activoFijoNeto)}</span>
                        </div>
                    </div>
                    
                    ${totalActivoDiferido > 0 ? `
                    <div style="padding: 1.5rem;">
                        <h5 style="color: var(--hot-pink); margin-bottom: 0.75rem; font-weight: 600;">Activo Diferido</h5>
                        ${activosDiferidos.map(cuenta => {
                            const saldo = saldosCuentas[cuenta] || 0;
                            return saldo !== 0 ? `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink);">
                                <span>${cuenta}</span>
                                <span style="font-weight: 600;">$${formatNumber(saldo)}</span>
                            </div>` : '';
                        }).join('')}
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; margin-top: 0.5rem; border-top: 3px double var(--magic-pink); font-weight: 700; background: var(--pastel-pink); padding: 1rem; border-radius: 8px;">
                            <span>Total Activo Diferido</span>
                            <span>$${formatNumber(totalActivoDiferido)}</span>
                        </div>
                    </div>` : ''}
                    
                    <div style="background: linear-gradient(135deg, var(--magic-pink), var(--hot-pink)); color: white; padding: 1.5rem; font-weight: 700; font-size: 1.2rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span>TOTAL ACTIVO</span>
                            <span>$${formatNumber(totalActivoFinal)}</span>
                        </div>
                    </div>
                </div>
                
                <div style="border: 3px solid var(--deep-purple); border-radius: 15px; overflow: hidden; background: white;">
                    <div style="background: linear-gradient(135deg, var(--deep-purple), var(--magic-purple)); color: white; padding: 1rem; font-weight: 600; text-align: center;">
                        <h4 style="margin: 0;">PASIVO Y CAPITAL</h4>
                    </div>
                    
                    <div style="padding: 1.5rem; border-bottom: 2px dashed var(--pastel-pink);">
                        <h5 style="color: var(--deep-purple); margin-bottom: 0.75rem; font-weight: 600;">Pasivo Circulante</h5>
                        ${pasivosCirculantes.map(cuenta => {
                            const saldo = saldosCuentas[cuenta] || 0;
                            return saldo !== 0 ? `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink);">
                                <span>${cuenta}</span>
                                <span style="font-weight: 600;">$${formatNumber(saldo)}</span>
                            </div>` : '';
                        }).join('')}
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; margin-top: 0.5rem; border-top: 3px double var(--deep-purple); font-weight: 700; background: var(--lavender); padding: 1rem; border-radius: 8px;">
                            <span>Total Pasivo</span>
                            <span>$${formatNumber(totalPasivo)}</span>
                        </div>
                    </div>
                    
                    <div style="padding: 1.5rem;">
                        <h5 style="color: var(--deep-purple); margin-bottom: 0.75rem; font-weight: 600;">Capital Contable</h5>
                        ${capitalSocial > 0 ? `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink);">
                            <span>Capital Social</span>
                            <span style="font-weight: 600;">$${formatNumber(capitalSocial)}</span>
                        </div>` : ''}
                        ${utilidadEjercicio !== 0 ? `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--pastel-pink);">
                            <span>Utilidad del Ejercicio</span>
                            <span style="font-weight: 600;">$${formatNumber(utilidadEjercicio)}</span>
                        </div>` : ''}
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; margin-top: 0.5rem; border-top: 3px double var(--deep-purple); font-weight: 700; background: var(--lavender); padding: 1rem; border-radius: 8px;">
                            <span>Total Capital</span>
                            <span>$${formatNumber(totalCapital)}</span>
                        </div>
                    </div>
                    
                    <div style="background: linear-gradient(135deg, var(--deep-purple), var(--magic-purple)); color: white; padding: 1.5rem; font-weight: 700; font-size: 1.2rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span>TOTAL PASIVO + CAPITAL</span>
                            <span>$${formatNumber(totalPasivo + totalCapital)}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="margin-top: 2rem; padding: 1.5rem; border-radius: 12px; background: ${Math.abs(totalActivoFinal - (totalPasivo + totalCapital)) < 0.01 ? 'linear-gradient(135deg, #d4edda, #c3e6cb)' : 'linear-gradient(135deg, #f8d7da, #f5c6cb)'}; color: ${Math.abs(totalActivoFinal - (totalPasivo + totalCapital)) < 0.01 ? '#155724' : '#721c24'}; text-align: center; font-weight: 600; border: 2px solid ${Math.abs(totalActivoFinal - (totalPasivo + totalCapital)) < 0.01 ? '#27AE60' : '#E74C3C'};">
                <span style="font-size: 1.5rem; margin-right: 0.5rem;">${Math.abs(totalActivoFinal - (totalPasivo + totalCapital)) < 0.01 ? '✅' : '❌'}</span>
                ${Math.abs(totalActivoFinal - (totalPasivo + totalCapital)) < 0.01 ? 
                  '¡Balance cuadra correctamente! ✨' : 
                  'Balance no cuadra - Revisar transacciones'}
            </div>
        </div>`;
    
    container.innerHTML = html;
}

function calcularUtilidadEjercicio() {
    const ventas = saldosCuentas['Ventas'] || 0;
    const gastosVenta = saldosCuentas['Gastos de venta'] || 0;
    const gastosAdmin = saldosCuentas['Gastos de admon'] || 0;
    const compras = saldosCuentas['Compras'] || 0;
    
    const totalGastos = gastosVenta + gastosAdmin + compras;
    const utilidadOperacion = ventas - totalGastos;
    const isr = Math.max(utilidadOperacion * 0.30, 0);
    const ptu = Math.max(utilidadOperacion * 0.10, 0);
    
    return utilidadOperacion - isr - ptu;
}

// LIBRO DIARIO
function generarLibroDiario() {
    const container = document.getElementById('report-container') || document.getElementById('report-container');
    let html = `
        <div class="report-container">
            <div class="report-header">
                <h3>📖 Libro Diario Mágico</h3>
                <div class="report-meta">Registro cronológico de transacciones</div>
            </div>`;
    
    if (transacciones.length === 0) {
        html += `
            <div class="empty-state">
                <span class="icon">📊</span>
                <h4>No hay transacciones registradas</h4>
                <p>Registre algunas transacciones para generar el libro diario.</p>
            </div>
        </div>`;
        container.innerHTML = html;
        return;
    }
    
    html += `<div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Cuenta</th>
                            <th>Concepto</th>
                            <th class="text-right">Debe</th>
                            <th class="text-right">Haber</th>
                        </tr>
                    </thead>
                    <tbody>`;
    
    // Agrupar transacciones por fecha
    const transaccionesPorFecha = {};
    
    transacciones.forEach(tx => {
        if (!transaccionesPorFecha[tx.fecha]) {
            transaccionesPorFecha[tx.fecha] = [];
        }
        transaccionesPorFecha[tx.fecha].push(tx);
    });
    
    // Ordenar fechas cronológicamente
    const fechasOrdenadas = Object.keys(transaccionesPorFecha).sort();
    let totalGeneralDebe = 0;
    let totalGeneralHaber = 0;
    
    // Generar filas agrupadas por fecha
    fechasOrdenadas.forEach(fecha => {
        const transaccionesDia = transaccionesPorFecha[fecha];
        let totalDebe = 0;
        let totalHaber = 0;
        
        // Primera fila con fecha
        html += `<tr style="background: var(--pastel-pink); font-weight: 600;">
                    <td><strong>${fecha}</strong></td>
                    <td colspan="4"></td>
                 </tr>`;
        
        // Transacciones del día
        transaccionesDia.forEach((tx, index) => {
            const concepto = tx.concepto || 'Transacción';
            html += `<tr>
                        <td></td>
                        <td><strong>${tx.cuenta}</strong></td>
                        <td>${concepto}</td>
                        <td class="text-right" style="color: #27AE60; font-weight: 600;">${tx.cargo > 0 ? `$${formatNumber(tx.cargo)}` : ''}</td>
                        <td class="text-right" style="color: #E74C3C; font-weight: 600;">${tx.abono > 0 ? `$${formatNumber(tx.abono)}` : ''}</td>
                    </tr>`;
            
            totalDebe += tx.cargo;
            totalHaber += tx.abono;
        });
        
        // Totales del día
        html += `<tr style="background: var(--lavender); font-weight: 600;">
                    <td colspan="3"><strong>Totales del día ${fecha}</strong></td>
                    <td class="text-right"><strong>$${formatNumber(totalDebe)}</strong></td>
                    <td class="text-right"><strong>$${formatNumber(totalHaber)}</strong></td>
                 </tr>`;
                 
        totalGeneralDebe += totalDebe;
        totalGeneralHaber += totalHaber;
    });
    
    // Totales generales
    html += `<tr style="background: linear-gradient(135deg, var(--magic-pink), var(--hot-pink)); color: white; font-weight: 700;">
                <td colspan="3"><strong>TOTAL GENERAL</strong></td>
                <td class="text-right"><strong>$${formatNumber(totalGeneralDebe)}</strong></td>
                <td class="text-right"><strong>$${formatNumber(totalGeneralHaber)}</strong></td>
             </tr>`;
    
    html += `</tbody></table></div>`;
    
    // Verificar si cuadra
    const cuadra = Math.abs(totalGeneralDebe - totalGeneralHaber) < 0.01;
    html += `<div style="margin-top: 1rem; padding: 1.5rem; border-radius: 12px; background: ${cuadra ? 'linear-gradient(135deg, #d4edda, #c3e6cb)' : 'linear-gradient(135deg, #f8d7da, #f5c6cb)'}; color: ${cuadra ? '#155724' : '#721c24'}; text-align: center; font-weight: 600; border: 2px solid ${cuadra ? '#27AE60' : '#E74C3C'};">
                <span style="font-size: 1.5rem; margin-right: 0.5rem;">${cuadra ? '✅' : '❌'}</span>
                ${cuadra ? '¡Libro Diario cuadra correctamente! ✨' : 'Libro Diario no cuadra - Revisar transacciones'}
             </div>
        </div>`;
    
    container.innerHTML = html;
}

// Navegación entre secciones
document.addEventListener('DOMContentLoaded', () => {
    // Cargar datos primero
    cargarDatos();
    
    // Inicializar interfaz
    renderSelectOptions();
    renderBalance();
    renderHistory();
    actualizarEstadisticasFooter();
    
    // Configurar navegación
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.content-section');
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remover clase active de todos los botones y secciones
            navButtons.forEach(btn => btn.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));
            
            // Agregar clase active al botón clickeado
            button.classList.add('active');
            
            // Mostrar sección correspondiente
            const sectionId = button.getAttribute('data-section');
            document.getElementById(sectionId).classList.add('active');
        });
    });
    
    // Configurar el formulario
    const transactionForm = document.getElementById('transaction-form');
    if (transactionForm) {
        transactionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const fecha = document.getElementById('fecha').value;
            const cuenta = document.getElementById('cuenta').value;
            const cargo = parseFloat(document.getElementById('cargo').value) || 0;
            const abono = parseFloat(document.getElementById('abono').value) || 0;
            const concepto = document.getElementById('concepto').value.trim() || 'Sin concepto';

            // Validaciones
            if (!fecha) {
                alert('❌ Por favor seleccione una fecha');
                return;
            }
            
            if (!cuenta) {
                alert('❌ Por favor seleccione una cuenta');
                return;
            }
            
            if (cargo <= 0 && abono <= 0) {
                alert('❌ Debe ingresar un cargo o un abono');
                return;
            }
            
            if (cargo > 0 && abono > 0) {
                alert('❌ No puede ingresar cargo y abono simultáneamente');
                return;
            }

            // Encontrar la cuenta para determinar el tipo
            const cuentaData = findAccountByName(cuenta);
            if (!cuentaData) {
                alert('❌ Cuenta no encontrada en el catálogo');
                return;
            }

            const tipoCuenta = cuentaData.tipo;

            // Actualizar saldo según el tipo de cuenta
            if (tipoCuenta === 'Activo' || tipoCuenta === 'Gasto') {
                saldosCuentas[cuenta] = (saldosCuentas[cuenta] || 0) + (cargo - abono);
            } else if (tipoCuenta === 'Pasivo' || tipoCuenta === 'Capital Contable' || tipoCuenta === 'Ingreso') {
                saldosCuentas[cuenta] = (saldosCuentas[cuenta] || 0) + (abono - cargo);
            }

            // Agregar transacción
            transacciones.push({ fecha, cuenta, cargo, abono, concepto });

            // Guardar y actualizar
            guardarDatos();
            renderBalance();
            renderHistory();

            // Mostrar confirmación
            alert(`✅ Transacción agregada correctamente\n💰 ${cuenta}: $${formatNumber(cargo > 0 ? cargo : abono)}`);

            e.target.reset();
            
            // Establecer fecha actual por defecto
            document.getElementById('fecha').valueAsDate = new Date();
        });
        
        // Establecer fecha actual por defecto
        document.getElementById('fecha').valueAsDate = new Date();
    }
    
    console.log('💄 Drag Glamour - Sistema contable mágico inicializado:', {
        transacciones: transacciones.length,
        cuentas: catalogoCuentas.length,
        desdeAlmacenamiento: localStorage.getItem(STORAGE_KEYS.TRANSACCIONES) !== null
    });
});