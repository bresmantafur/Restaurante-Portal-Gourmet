El Portal Gourmet - Proyecto listo
=================================

Este paquete contiene el proyecto web "El Portal Gourmet" preparado con mejoras
en el backend y un panel de administración funcional.

--------------------------------
1. Importar la base de datos
--------------------------------
 - Usa el archivo restaurante.sql incluido.
 - Con phpMyAdmin: importar restaurante.sql
 - O desde terminal: 
   mysql -u root -p restaurante < restaurante.sql

--------------------------------
2. Variables de entorno (opcional)
--------------------------------
Puedes crear un archivo .env o exportar las variables en tu sistema:

 DB_HOST=127.0.0.1
 DB_USER=root
 DB_PASS=
 DB_NAME=restaurante
 SESSION_SECRET=una_clave_segura

Si no defines estas variables, se usarán los valores por defecto.

--------------------------------
3. Instalar dependencias
--------------------------------
En la carpeta del proyecto, abre una terminal y ejecuta:

 npm install

Esto instalará express, mysql2, bcrypt, multer, etc.

--------------------------------
4. Ejecutar el servidor
--------------------------------
 - Para desarrollo con reinicios automáticos: npm run dev
 - Para producción: npm start

El servidor levantará en http://localhost:3000

--------------------------------
5. Crear el primer admin
--------------------------------
Si la tabla "admin" está vacía, crea un admin con:

 POST /api/admin/create-first
 Body JSON:
 {
   "username": "admin",
   "password": "tuclave"
 }

Puedes usar Postman o fetch desde el navegador.

--------------------------------
6. Acceder al panel de administración
--------------------------------
Abre en el navegador:

 http://localhost:3000/admin

--------------------------------
Notas adicionales
--------------------------------
- Las imágenes subidas se guardan en: public/uploads/
- Puedes gestionar:
   * Menú: agregar/editar/eliminar platos con imágenes
   * Comentarios: aprobar o rechazar
   * Ajustes: espacio para personalizar
