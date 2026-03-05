import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

//import { AuthService } from 'tu-ruta-al-servicio'; // Importa tu servicio de autenticación
import { HttpClient, HttpClientModule } from '@angular/common/http'; // <-- Añade esto
declare const bootstrap: any; // Añade esto al inicio del archivo
import { Router } from '@angular/router';
import { UserModel } from '../../models/UserModel.model';

import { ConceptService } from '../../services/concept.service';
import { ConceptModelRes } from '../../models/ConceptModelRes.model';
import { ConceptModelReq } from '../../models/ConceptModelReq.model';

import { UserService } from '../../services/user.service';
import { UserListReq } from '../../models/users/UserListReq.model';
import { UserListRes } from '../../models/users/UserListRes.model';

import Swal from 'sweetalert2';


@Component({
  selector: 'app-login.component',
  imports: [
    ReactiveFormsModule,
    HttpClientModule
],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  
  loginForm: FormGroup;
  
  constructor(
    private fb: FormBuilder,
    private router: Router,   
    private http: HttpClient,
    private conceptService: ConceptService,
    private userService: UserService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  error = false;
  listConcepts: ConceptModelRes[] = [];
  listUsers: UserListRes[] = [];
  listUsers1: UserListRes[] = [];

  userModel: UserModel = { userModel: '', passModel: '' };
  conceptModelReq: ConceptModelReq = {
    idApplication: 0,
    idCompany: 0,
    idConceptRisk: 0,
    isList: 0,
    nomConceptRisk: ""
  };


  userListReq: UserListReq = {
    idUser: 0,    
    idApplication: 0,
    idCompany: 0,
    indUsername: '',
    indPassword: '',
    operationType: 0
  };  
  
  showPassword = false;

  ngOnInit() {
    localStorage.removeItem('currentUser'); 
    localStorage.removeItem('sessIdCompany'); 
    localStorage.removeItem('sessNomCompany'); 
  }

  async onSubmit() {
  if (this.loginForm.valid) {

      this.userModel.userModel = this.loginForm.value.username;
      this.userModel.passModel= this.loginForm.value.password;

      this.userListReq.idUser = 0;
      this.userListReq.idApplication = 1;
      this.userListReq.idCompany = 0;
      this.userListReq.indUsername = this.loginForm.value.username;
      this.userListReq.indPassword = this.loginForm.value.password;
      this.userListReq.operationType = 4;
      
      this.userService.getListUsers(this.userListReq).subscribe({
      next: (response) => {
        this.listUsers = response;        
        
        if(this.listUsers.length == 0){
          Swal.fire({
            icon: "error",
            title: "Validación de Usuario",
            text: "Verifique usuario y contraseña!",
            footer: 'No es Posible Ingresar'
          });
          this.router.navigateByUrl('/login');
        }else{
          localStorage.setItem('currentUser', JSON.stringify(this.loginForm.value.username));      
          localStorage.setItem('sessIdCompany', JSON.stringify(this.listUsers[0].idCompany));
          localStorage.setItem('sessNomCompany', JSON.stringify(this.listUsers[0].nomCompany));
          localStorage.setItem('sessUserRol', JSON.stringify(this.listUsers[0].indRol));

          Swal.fire({
              title: "Validando Acceso!",
              html: "Validando información, espere un momento.",
              timer: 2000,
              timerProgressBar: true,
              didOpen: () => {
                Swal.showLoading();
              },
              willClose: () => {
                clearInterval(2000);
              }
            }).then((result) => {
              /* Read more about handling dismissals below */
              if (result.dismiss === Swal.DismissReason.timer) {
                if(this.listUsers[0].indRol === 'owner'){                  
                  this.router.navigateByUrl('/loginadm');
                }else{
                  if(this.listUsers.length > 1){                    
                    this.router.navigateByUrl('/loginadm');
                  }else{
                    // Validar contraseña
                    this.userListReq.operationType = 3;
                    this.userService.getListUsers(this.userListReq).subscribe({
                      next: (response1) => {
                        this.listUsers1 = response1;
                        if(this.listUsers1.length == 0){
                          Swal.fire({
                            icon: "error",
                            title: "Validación de Usuario",
                            text: "Verifique usuario y contraseña!",
                            footer: 'No es Posible Ingresar'
                          });
                          this.router.navigateByUrl('/login');
                        }else{                          
                          this.router.navigateByUrl('/concepts');
                        }
                      }
                    });
                  }
                }
              }
            });
        }


        
      },
        error: () => {
          this.error = true;
        }
      });	

    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }


}
