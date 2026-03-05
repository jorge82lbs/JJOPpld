import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

//import { AuthService } from 'tu-ruta-al-servicio'; // Importa tu servicio de autenticación
import { HttpClient, HttpClientModule } from '@angular/common/http'; // <-- Añade esto
declare const bootstrap: any; // Añade esto al inicio del archivo
import { Router } from '@angular/router';
import { UserModel } from '../../models/UserModel.model';

import { CompanyService } from '../../services/company.service';
import { CompanyListReq } from '../../models/company/CompanyListReq.model';
import { CompanyListRes } from '../../models/company/CompanyListRes.model';

import { UserService } from '../../services/user.service';
import { UserListReq } from '../../models/users/UserListReq.model';
import { UserListRes } from '../../models/users/UserListRes.model';



import Swal from 'sweetalert2';


@Component({
  selector: 'app-loginadm',
  imports: [ReactiveFormsModule,
    HttpClientModule
  ],
  templateUrl: './loginadm.component.html',
  styleUrl: './loginadm.component.css',
})
export class LoginadmComponent implements OnInit {

  loginForm: FormGroup;
  
  constructor(
    private fb: FormBuilder,
    private router: Router,   
    private http: HttpClient,    
    private companyService: CompanyService,
    private userService: UserService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      htmlCompany: []
    });
  }

  error = false;  
  showPassword = false;
  loggedUser: string = '';
  sessIdCompany: string = '';
  sessNomCompany: string = '';
  sessUserRol: string = '';
  localIdCompany: number = 0;
  conceptTxtMain: string = ''; 
  conceptTxtIDMain: number = 0; 
  
  listMain: CompanyListRes[] = [];
  listUsers: UserListRes[] = [];
  userModel: UserModel = { userModel: '', passModel: '' };
  
  companyListReq: CompanyListReq = {
    idCompany: 0,
    idApplication: 0,
    username: '',
    rol: '',
    operationType: 0
  }

  userListReq: UserListReq = {
    idUser: 0,    
    idApplication: 0,
    idCompany: 0,
    indUsername: '',
    indPassword: '',
    operationType: 0
  };  
      

  ngOnInit() {

    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');    
    this.loggedUser = user;

    this.sessIdCompany = JSON.parse(localStorage.getItem('sessIdCompany') || '{}');
    this.sessNomCompany = JSON.parse(localStorage.getItem('sessNomCompany') || '{}');
    this.sessUserRol = JSON.parse(localStorage.getItem('sessUserRol') || '{}');
    this.localIdCompany = Number(this.sessIdCompany);
          
    this.conceptTxtMain = this.sessNomCompany;
    this.conceptTxtIDMain = Number(this.sessIdCompany);

    this.getInitialList(1, 1, this.loggedUser, this.sessUserRol, 3);

  }

  getInitialList(pIdApplication: number,
                 pIdCompany: number,
                 pUsername: string,
                 pUserRol: string,
                 pTypeOperation: number
                ){
    this.companyListReq.idApplication = pIdApplication;
    this.companyListReq.idCompany = pIdCompany;
    this.companyListReq.username = pUsername;
    this.companyListReq.rol = pUserRol;
    this.companyListReq.operationType = pTypeOperation;
    
    this.companyService.getListCompanies(this.companyListReq).subscribe({
    next: (response) => {
      this.listMain = response;          
    },
      error: () => {
        this.error = true;
      }
    });	  
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      
      this.userModel.userModel = this.loginForm.value.username;
      this.userModel.passModel = this.loginForm.value.password;      

      this.userListReq.idUser = 0;
      this.userListReq.idApplication = 1;
      this.userListReq.idCompany = Number(this.sessIdCompany);      
      this.userListReq.indUsername = this.loginForm.value.username;
      this.userListReq.indPassword = this.loginForm.value.password;
      this.userListReq.operationType = 5;
      if(this.sessUserRol === 'owner'){
        this.userListReq.operationType = 6;
      }
            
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
          this.router.navigateByUrl('/loginadm');
        }else{
          localStorage.setItem('currentUser', JSON.stringify(this.loginForm.value.username));      
          localStorage.setItem('sessIdCompany', JSON.stringify(this.listUsers[0].idCompany));
          localStorage.setItem('sessNomCompany', JSON.stringify(this.listUsers[0].nomCompany));
          localStorage.setItem('sessUserRol', JSON.stringify(this.listUsers[0].indRol));

          console.log("username (ADM): ", this.loginForm.value.username);  
          console.log("Password (ADM): ", this.loginForm.value.password);  
          console.log("idCompany (ADM): ", this.listUsers[0].idCompany);    
          console.log("nomCompany (ADM): ", this.listUsers[0].nomCompany);    
          console.log("indRol (ADM): ", this.listUsers[0].indRol);    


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
                  this.router.navigateByUrl('/concepts');
                }else{
                  if(this.listUsers.length === 1){
                    this.router.navigateByUrl('/concepts');
                  }else{
                      Swal.fire({
                        icon: "error",
                        title: "Validación de Usuario",
                        text: "Verifique usuario y contraseña!",
                        footer: 'No es Posible Ingresar'
                      });
                      this.router.navigateByUrl('/login');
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

  onSelectionChange(event: any) {
    const selectedElement = event.target;
    const value = selectedElement.value;    
    const label = selectedElement.options[selectedElement.selectedIndex].text;    
    this.sessIdCompany = value;
    this.sessNomCompany = label;


  }

}
