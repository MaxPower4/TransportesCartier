<?php
    $to = 'admin@transportescartier.com';
    $firstname = $_POST["name"];
    $email= $_POST["email"];
    $text= $_POST["message"];
    $message = $text;

    if (@mail($to, $email, $message))
    { 
        ?>       
        <h2>El mensaje ha sido enviado correctamente.</h2>
        <h2>Seras devuelto a la pagina principal en 5 segundos</h2>
        <?php
    }else{
        echo 'El mensaje NO ha sido enviado.';
    }

?>
